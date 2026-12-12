import { useEffect, useState } from "react";
import {
  listDeliveries,
  listHouseholds,
  listPauses,
  markDelivered,
  type Household as HouseholdRow,
  type Pause,
} from "../lib/api";
import { formatDate, todayIST } from "../lib/dates";

export default function StaffPage() {
  const today = todayIST();
  const [households, setHouseholds] = useState<HouseholdRow[]>([]);
  const [pauses, setPauses] = useState<Pause[]>([]);
  const [delivered, setDelivered] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([listHouseholds(), listPauses(), listDeliveries(todayIST())])
      .then(([h, p, d]) => {
        setHouseholds(h);
        setPauses(p);
        setDelivered(d);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const pausedIds = new Set(
    pauses.filter((p) => p.start_date <= today && today <= p.end_date).map((p) => p.household_id),
  );
  const due = households.filter((h) => !pausedIds.has(h.id));
  const doneCount = due.filter((h) => delivered.has(h.id)).length;
  const litresToLoad = due.reduce((sum, h) => sum + h.litres_per_day, 0);
  const progressPct = due.length > 0 ? Math.round((doneCount / due.length) * 100) : 0;

  const flip = (id: string, on: boolean) =>
    setDelivered((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggle = async (h: HouseholdRow) => {
    const on = !delivered.has(h.id);
    flip(h.id, on);
    try {
      await markDelivered(h.id, todayIST(), on);
      setError("");
    } catch (e) {
      flip(h.id, !on); // put it back if saving failed
      setError((e as Error).message);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <div className="stack">
      <div className="card card-hero">
        <div className="status-bar">
          <div className="card-title">Deliveries for {formatDate(today)}</div>
          <span className="pill">{litresToLoad} L total load</span>
        </div>
        <div className="amount">
          {doneCount} of {due.length} done
        </div>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="muted">
          {progressPct}% complete · {pausedIds.size} paused today
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <ul className="list">
        {households.map((h) => {
          const paused = pausedIds.has(h.id);
          const done = delivered.has(h.id);
          return (
            <li key={h.id} className={paused ? "row ended" : done ? "row row-done" : "row"}>
              <div>
                <strong>{h.name}</strong>
                <div className="muted">{h.litres_per_day} L daily</div>
              </div>
              {paused ? (
                <span className="pill pill-amber">Paused today</span>
              ) : (
                <button className={done ? "done" : ""} onClick={() => void toggle(h)}>
                  {done ? "Delivered ✓" : "Mark delivered"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
