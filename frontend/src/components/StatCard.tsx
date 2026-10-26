import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "positive" | "negative" | "neutral" | "accent";
}

export function StatCard({ label, value, hint, tone = "neutral" }: StatCardProps) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}</strong>
      {hint !== undefined ? <span className="stat-card__hint">{hint}</span> : null}
    </div>
  );
}
