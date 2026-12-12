import { useState } from "react";
import { formatDate, todayIST } from "./lib/dates";
import { isConfigured } from "./lib/supabase";
import HouseholdPage from "./pages/Household";
import OwnerPage from "./pages/Owner";
import StaffPage from "./pages/Staff";

const TABS = ["Household", "Staff", "Owner"] as const;
type Tab = (typeof TABS)[number];

export default function App() {
  const [tab, setTab] = useState<Tab>("Household");
  const today = formatDate(todayIST());

  if (!isConfigured) {
    return (
      <div className="app">
        <div className="card">
          <div className="card-title">Setup needed</div>
          <p className="muted">
            Copy <code>.env.example</code> to <code>.env</code>, add your Supabase URL and anon key, then restart the
            dev server.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand-row">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 3h6" />
                <path d="M10 3v3l-3 4v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9l-3-4V3" />
                <path d="M7 14h10" />
              </svg>
            </div>
            <div>
              <h1>Gokula Fresh Dairy</h1>
              <div className="brand-sub">Farm-fresh morning delivery &amp; transparent billing</div>
            </div>
          </div>
          <span className="date-chip">{today}</span>
        </div>

        <nav aria-label="Role switcher">
          {TABS.map((t) => (
            <button key={t} className={t === tab ? "tab active" : "tab"} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {tab === "Household" && <HouseholdPage />}
        {tab === "Staff" && <StaffPage />}
        {tab === "Owner" && <OwnerPage />}
      </main>

      <footer>
        <span className="footer-pill">Demo mode · Sample data · No login required</span>
      </footer>
    </div>
  );
}
