import { PRICE_PER_LITRE, type Bill } from "../lib/billing";
import { inr } from "../lib/dates";

interface Props {
  title: string;
  subtitle?: string;
  bill: Bill;
  litresPerDay: number;
  featured?: boolean;
}

export default function BillCard({ title, subtitle, bill, litresPerDay, featured = false }: Props) {
  return (
    <div className={featured ? "card card-hero" : "card"}>
      <div className="card-title">{title}</div>
      {subtitle && <div className="muted">{subtitle}</div>}
      <div className="amount">{inr(bill.amount)}</div>
      <div className="bill-meta">
        <div className="muted">
          {bill.billedDays} days × {litresPerDay} L × Rs {PRICE_PER_LITRE} per litre
        </div>
        {bill.pausedDays > 0 && (
          <div className="muted">
            {bill.pausedDays} paused {bill.pausedDays === 1 ? "day is" : "days are"} not charged
          </div>
        )}
      </div>
    </div>
  );
}
