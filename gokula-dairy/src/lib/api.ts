import { addDays, formatDate, todayIST } from "./dates";
import { findOverlap } from "./pauses";
import { supabase } from "./supabase";

export interface Household {
  id: string;
  name: string;
  litres_per_day: number;
}

export interface Pause {
  id: string;
  household_id: string;
  start_date: string; // YYYY-MM-DD, inclusive
  end_date: string; // YYYY-MM-DD, inclusive
}

function client() {
  if (!supabase) throw new Error("Supabase is not configured. Check your .env file.");
  return supabase;
}

export async function listHouseholds(): Promise<Household[]> {
  const { data, error } = await client()
    .from("households")
    .select("id, name, litres_per_day")
    .order("name");
  if (error) throw new Error(error.message);
  return (data ?? []).map((h) => ({ ...h, litres_per_day: Number(h.litres_per_day) }));
}

export async function listPauses(householdId?: string): Promise<Pause[]> {
  let query = client().from("pauses").select("id, household_id, start_date, end_date").order("start_date");
  if (householdId) query = query.eq("household_id", householdId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Pause[];
}

/**
 * Pauses must start tomorrow or later: today's milk is already delivered in the morning.
 * A new pause may not share any day with a pause the household already has.
 */
export async function addPause(householdId: string, start: string, end: string): Promise<void> {
  const earliest = addDays(todayIST(), 1);
  if (!start || !end) throw new Error("Choose both a start and an end date.");
  if (start < earliest) throw new Error("A pause must start tomorrow or later.");
  if (end < start) throw new Error("The end date cannot be before the start date.");

  const current = await listPauses(householdId);
  const clash = findOverlap(
    start,
    end,
    current.map((p) => ({ start: p.start_date, end: p.end_date })),
  );
  if (clash) {
    throw new Error(
      `You already have a pause from ${formatDate(clash.start)} to ${formatDate(clash.end)} that overlaps these dates. ` +
        `Resume it first, or choose different dates.`,
    );
  }

  const { error } = await client()
    .from("pauses")
    .insert({ household_id: householdId, start_date: start, end_date: end });
  if (error) throw new Error(error.message);
}

/** Resume = deliveries restart tomorrow. A pause that has not begun yet is simply removed. */
export async function resumePause(pause: Pause): Promise<void> {
  const today = todayIST();
  if (pause.end_date <= today) throw new Error("This pause has already ended.");
  if (pause.start_date > today) {
    const { error } = await client().from("pauses").delete().eq("id", pause.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await client().from("pauses").update({ end_date: today }).eq("id", pause.id);
    if (error) throw new Error(error.message);
  }
}

/** Ids of the households marked delivered on a date. */
export async function listDeliveries(date: string): Promise<Set<string>> {
  const { data, error } = await client().from("deliveries").select("household_id").eq("delivery_date", date);
  if (error) throw new Error(error.message);
  return new Set((data ?? []).map((d) => d.household_id as string));
}

export async function markDelivered(householdId: string, date: string, delivered: boolean): Promise<void> {
  if (delivered) {
    const { error } = await client()
      .from("deliveries")
      .upsert(
        { household_id: householdId, delivery_date: date },
        { onConflict: "household_id,delivery_date", ignoreDuplicates: true },
      );
    if (error) throw new Error(error.message);
  } else {
    const { error } = await client()
      .from("deliveries")
      .delete()
      .eq("household_id", householdId)
      .eq("delivery_date", date);
    if (error) throw new Error(error.message);
  }
}
