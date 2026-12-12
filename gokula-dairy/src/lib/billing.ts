export const PRICE_PER_LITRE = 56;

/** Inclusive date range, both ends as "YYYY-MM-DD". */
export interface PauseRange {
  start: string;
  end: string;
}

export interface Bill {
  billedDays: number;
  pausedDays: number;
  litres: number;
  amount: number;
}

export interface BillInput {
  litresPerDay: number;
  year: number;
  month: number; // 1-12
  pauses?: PauseRange[];
  throughDay?: number; // for a running bill; defaults to the last day of the month
  pricePerLitre?: number;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function isoDay(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function calculateBill(input: BillInput): Bill {
  const { litresPerDay, year, month, pauses = [], pricePerLitre = PRICE_PER_LITRE } = input;

  if (!Number.isFinite(litresPerDay) || litresPerDay < 0) {
    throw new Error("litresPerDay must be a number >= 0");
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error("month must be 1-12");
  }
  const lastDay = daysInMonth(year, month);
  const through = input.throughDay ?? lastDay;
  if (!Number.isInteger(through) || through < 0 || through > lastDay) {
    throw new Error(`throughDay must be 0-${lastDay}`);
  }
  for (const p of pauses) {
    if (!ISO_DAY.test(p.start) || !ISO_DAY.test(p.end)) {
      throw new Error("pause dates must be YYYY-MM-DD");
    }
    if (p.start > p.end) {
      throw new Error("pause start must not be after end");
    }
  }

  let billedDays = 0;
  let pausedDays = 0;
  for (let d = 1; d <= through; d++) {
    const day = isoDay(year, month, d);
    const paused = pauses.some((p) => p.start <= day && day <= p.end);
    if (paused) pausedDays++;
    else billedDays++;
  }

  const litres = billedDays * litresPerDay;
  const amount = Math.round(litres * pricePerLitre * 100) / 100;
  return { billedDays, pausedDays, litres, amount };
}
