/** Inclusive date range, both ends as "YYYY-MM-DD". */
export interface DateRange {
  start: string;
  end: string;
}

/** The first existing pause that shares at least one day with the new one, or null. */
export function findOverlap(start: string, end: string, existing: DateRange[]): DateRange | null {
  return existing.find((p) => p.start <= end && start <= p.end) ?? null;
}
