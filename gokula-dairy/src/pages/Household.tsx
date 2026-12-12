import { useCallback, useEffect, useState, type FormEvent } from "react";
import BillCard from "../components/BillCard";
import {
  addPause,
  listDeliveries,
  listHouseholds,
  listPauses,
  resumePause,
  type Household as HouseholdRow,
  type Pause,
} from "../lib/api";
import { calculateBill } from "../lib/billing";
import { addDays, formatDate, parseISO, todayIST } from "../lib/dates";

export default function HouseholdPage() {
  const today = todayIST();
  const tomorrow = addDays(today, 1);
  const { year, month, day } = parseISO(today);

  const [households, setHouseholds] = useState<HouseholdRow[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [pauses, setPauses] = useState<Pause[]>([]);
  const [deliveredToday, setDeliveredToday] = useState(false);
  const [start, setStart] = useState(tomorrow);
  const [end, setEnd] = useState(tomorrow);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    listHouseholds()
      .then((rows) => {
        setHouseholds(rows);
        if (rows.length > 0) setSelectedId(rows[0].id);
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  const reload = useCallback(async (id: string) => {
    try {
      const [p, delivered] = await Promise.all([listPauses(id), listDeliveries(todayIST())]);
      setPauses(p);
      setDeliveredToday(delivered.has(id));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    if (selectedId) void reload(selectedId);
  }, [selectedId, reload]);

  const household = households.find((h) => h.id === selectedId);
  if (!household) return <p className="muted">{error || "Loading…"}</p>;

  const ranges = pauses.map((p) => ({ start: p.start_date, end: p.end_date }));
  const soFar = calculateBill({ litresPerDay: household.litres_per_day, year, month, pauses: ranges, throughDay: day });
  const fullMonth = calculateBill({ litresPerDay: household.litres_per_day, year, month, pauses: ranges });

  const pausedToday = pauses.some((p) => p.start_date <= today && today <= p.end_date);
  const status = pausedToday ? "Paused today" : deliveredToday ? "Delivered today" : "Delivery due today";

  const onPause = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await addPause(household.id, start, end);
      await reload(household.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onResume = async (pause: Pause) => {
    setBusy(true);
    try {
      await resumePause(pause);
      await reload(household.id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="card stack">
        <div className="status-bar">
          <span className={pausedToday ? "status-pill paused" : "status-pill active"}>
            <span className="status-dot" />
            {status}
          </span>
          <span className="pill">{household.litres_per_day} L / day plan</span>
        </div>

        <label>
          Select household
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            {households.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.litres_per_day} L a day)
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="grid-2">
        <BillCard
          featured
          title="Bill so far this month"
          subtitle={`1 to ${day} of this month`}
          bill={soFar}
          litresPerDay={household.litres_per_day}
        />
        <BillCard
          title="Full month projection"
          subtitle="With pauses booked so far"
          bill={fullMonth}
          litresPerDay={household.litres_per_day}
        />
      </div>

      <form className="card stack" onSubmit={onPause}>
        <div>
          <div className="card-title">Pause deliveries</div>
          <div className="muted">Pauses start from tomorrow. Today&apos;s milk is already on its way.</div>
        </div>
        <div className="date-grid">
          <label>
            From
            <input type="date" value={start} min={tomorrow} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label>
            To (last day paused)
            <input type="date" value={end} min={start || tomorrow} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        <button type="submit" disabled={busy}>
          Pause deliveries
        </button>
      </form>

      <div className="card">
        <div className="card-title">Your pauses</div>
        {pauses.length === 0 && <div className="muted">No pauses booked.</div>}
        <ul className="list">
          {pauses.map((p) => {
            const ended = p.end_date <= today;
            return (
              <li key={p.id} className={ended ? "row ended" : "row"}>
                <span>
                  <strong>{formatDate(p.start_date)}</strong> to <strong>{formatDate(p.end_date)}</strong>
                </span>
                {ended ? (
                  <span className="pill">Ended</span>
                ) : (
                  <button className="secondary" disabled={busy} onClick={() => void onResume(p)}>
                    Resume
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
