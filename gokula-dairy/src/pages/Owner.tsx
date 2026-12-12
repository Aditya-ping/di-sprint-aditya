import { useEffect, useState } from "react";
import { listHouseholds, listPauses, type Household as HouseholdRow, type Pause } from "../lib/api";
import { calculateBill } from "../lib/billing";
import { inr, monthLabel, parseISO, shiftMonth, throughDayFor, todayIST } from "../lib/dates";

export default function OwnerPage() {
  const today = todayIST();
  const now = parseISO(today);
  const [ym, setYm] = useState({ year: now.year, month: now.month });
  const [households, setHouseholds] = useState<HouseholdRow[]>([]);
  const [pauses, setPauses] = useState<Pause[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([listHouseholds(), listPauses()])
      .then(([h, p]) => {
        setHouseholds(h);
        setPauses(p);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Loading…</p>;

  const through = throughDayFor(ym.year, ym.month, today);

  const rows = households.map((h) => {
    const ranges = pauses
      .filter((p) => p.household_id === h.id)
      .map((p) => ({ start: p.start_date, end: p.end_date }));
    const base = { litresPerDay: h.litres_per_day, year: ym.year, month: ym.month, pauses: ranges };
    return {
      household: h,
      soFar: calculateBill({ ...base, throughDay: through }),
      full: calculateBill(base),
    };
  });

  const totalSoFar = rows.reduce((sum, r) => sum + r.soFar.amount, 0);
  const totalFull = rows.reduce((sum, r) => sum + r.full.amount, 0);
  const totalPausedDays = rows.reduce((sum, r) => sum + r.full.pausedDays, 0);

  return (
    <div className="stack">
      <div className="month-nav">
        <button className="secondary" aria-label="Previous month" onClick={() => setYm(shiftMonth(ym.year, ym.month, -1))}>
          ‹ Prev
        </button>
        <strong>{monthLabel(ym.year, ym.month)}</strong>
        <button className="secondary" aria-label="Next month" onClick={() => setYm(shiftMonth(ym.year, ym.month, 1))}>
          Next ›
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="grid-2">
        <div className="card card-hero">
          <div className="card-title">Full month projection</div>
          <div className="amount">{inr(totalFull)}</div>
          <div className="muted">{households.length} active households</div>
        </div>
        <div className="card">
          <div className="card-title">Billed so far</div>
          <div className="amount">{inr(totalSoFar)}</div>
          <div className="muted">{totalPausedDays} paused household-days this month</div>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Household</th>
              <th>L/day</th>
              <th>Paused days</th>
              <th>Billed so far</th>
              <th>Month total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ household, soFar, full }) => (
              <tr key={household.id}>
                <td>
                  <strong>{household.name}</strong>
                </td>
                <td>{household.litres_per_day}</td>
                <td>
                  {full.pausedDays > 0 ? (
                    <span className="pill pill-amber">{full.pausedDays}</span>
                  ) : (
                    <span className="muted">0</span>
                  )}
                </td>
                <td>{inr(soFar.amount)}</td>
                <td>
                  <strong>{inr(full.amount)}</strong>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3}>Total ({households.length} households)</td>
              <td>{inr(totalSoFar)}</td>
              <td>{inr(totalFull)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
