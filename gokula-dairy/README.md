# Gokula Fresh Dairy: pause, deliver, bill

Digital Innovators Summer AI Internship 2027, Sprint Pack, Brief 2.

**Live app:** https://relaxed-croquembouche-0d0a91.netlify.app/
**Loom walkthrough:** [PASTE LOOM LINK]

## The client problem

Gokula Fresh Dairy delivers milk every morning to 180 households in Vijayanagar, Mysuru, on a monthly subscription, at Rs 56 a litre.

- Delivery staff tick deliveries in a paper notebook.
- Households call or WhatsApp to pause deliveries, and those messages get missed.
- At month end the owner spends 2 full days working out bills from the notebook.
- About 12 households a month dispute their bill, mostly because paused days were still charged.

## What I built

A small web app with three views:

| View | What it does |
|---|---|
| **Household** | Pick a household, see the bill so far and the full-month bill with the working shown, pause deliveries for a date range, resume early. |
| **Staff** | Today's delivery list on a phone. Tap to mark each delivery done (tap again to undo). Paused households are greyed out. Shows litres to load. |
| **Owner** | Every household's bill for any month, paused days, and the total. |

Every bill on every screen comes from one function, `calculateBill` in `src/lib/billing.ts`, so the household and owner screens cannot disagree.

Stack: React, Vite, TypeScript, Supabase (Postgres, free tier), hosted on Netlify. Sample data: 8 made-up households, December 2026.

## Before and after, with working

### 1. Month-end billing time

| | Time |
|---|---|
| Today | 2 days a month = 2 x 8 hours = **16 hours** |
| With the app | Owner opens the Owner page and reviews it: about **15 minutes** (assumption) |
| Saved | 16 - 0.25 = **15.75 hours a month**, 15.75 x 12 = **189 hours a year** |

Assumption: a working day is 8 hours, and a review of the screen takes 15 minutes.

### 2. Disputes over paused days

The main cause of disputes is a paused day that was still charged. Here is what that looks like in the sample data (December 2026, 31 days, Rs 56 a litre):

| Household | Litres a day | Paused | Charged if the pause is missed | Correct bill | Overcharge that causes a dispute |
|---|---|---|---|---|---|
| Khan | 1 | 5th to 9th (5 days) | 31 x 1 x 56 = Rs 1,736 | 26 x 1 x 56 = **Rs 1,456** | Rs 280 |
| Reddy | 2 | 20th to 22nd (3 days) | 31 x 2 x 56 = Rs 3,472 | 28 x 2 x 56 = **Rs 3,136** | Rs 336 |

In the app, a pause is stored once and excluded from the bill automatically, so a missed WhatsApp message can no longer cause this overcharge.

| | Disputes a month |
|---|---|
| Today | 12 |
| With the app | The main cause is removed. I am not claiming exactly zero; some disputes will have other causes. |

Assumption (illustrative only): each dispute costs the owner about 15 minutes on the phone, so 12 x 15 = 3 hours a month is spent on them today.

### 3. All 8 sample households, December 2026

| Household | Litres a day | Paused days | Billed days | Bill |
|---|---|---|---|---|
| Sharma | 1 | 0 | 31 | Rs 1,736 |
| Rao | 0.5 | 0 | 31 | Rs 868 |
| Iyer | 2 | 0 | 31 | Rs 3,472 |
| Khan | 1 | 5 | 26 | Rs 1,456 |
| Gowda | 1.5 | 0 | 31 | Rs 2,604 |
| Thomas | 0.5 | 0 | 31 | Rs 868 |
| Bhat | 1 | 0 | 31 | Rs 1,736 |
| Reddy | 2 | 3 | 28 | Rs 3,136 |
| **Total** | | | | **Rs 15,876** |

This total was checked three ways: by hand (above), by the automated tests, and by a separate SQL query run directly on the database, which also gave Rs 15,876. The Owner page's "Month total" column shows the same figure. Its "Billed so far" column changes every day because it counts only up to today.

## How to use it

1. Open the live link.
2. **Household** tab: choose Khan. The bill shows 26 days x 1 L x Rs 56 = Rs 1,456. Choose a start date tomorrow or later, pause, and watch the full-month bill drop. Press Resume to undo.
3. **Staff** tab: tap "Mark delivered" next to a household. Refresh the page and the tick stays.
4. **Owner** tab: see all bills and the total. Use the arrows to change month.

Run it yourself:

```
npm install
cp .env.example .env     # add your Supabase URL and publishable key
npm run dev
npm test
```

Database: run `supabase/schema.sql`, then `supabase/seed.sql`, in the Supabase SQL editor.

## Rules and assumptions

- **Bill = every day that is not paused**, multiplied by litres a day and the price. Staff ticks are a delivery record, not the billing source, so a forgotten tick cannot undercharge.
- **A pause starts tomorrow or later.** Today's milk is delivered in the morning, so late pauses are what cause disputes. The rule is checked in code.
- **A new pause may not overlap an existing one.** The app tells the household which pause it clashes with.
- **Resume means deliveries restart tomorrow.** A pause that has not started yet is deleted.
- "Today" is always calculated in India time (Asia/Kolkata), not from the device clock.
- Sample month is December 2026 because the brief does not name one.
- A pause that crosses a month boundary only affects the days inside each month.

## Tests

`npm test` runs 24 tests. They cover the Khan and Reddy cases above, a pause that crosses a month boundary in each direction, a household paused all month, overlapping pauses in the bill, a single-day pause, a leap February, bad input, the all-8-households total of Rs 15,876, the date helpers, and the rule that rejects a new pause overlapping an existing one.

## Where to look in the code

| What | File |
|---|---|
| Billing calculation | `src/lib/billing.ts` |
| Pause, resume and delivery rules | `src/lib/api.ts` |
| Overlap check | `src/lib/pauses.ts` |
| India-time date helpers | `src/lib/dates.ts` |
| Owner table | `src/pages/Owner.tsx` |
| Database tables and access rules | `supabase/schema.sql` |

## Limits (honest)

- **Demo mode, no login.** The database rules allow anyone with the app to read and change the sample data. This is fine for fake data. A real deployment would use Supabase Auth with row-level security so a household can only change its own pauses.
- Prices are fixed at Rs 56 a litre in code.
- Only the 8 sample households are loaded, not all 180.

## AI tools used

- **Claude** (Anthropic): planning, the billing function and its tests, the first draft of the app, and this README.
- **Antigravity** (Google): [EDIT: say honestly what you used it for].

I read and can explain every file.
