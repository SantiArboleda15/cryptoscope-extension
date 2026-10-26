import type { SignalDirection } from "@cryptoscope/shared";
import { directionLabel } from "../utils/format";

interface SignalBadgeProps {
  direction: SignalDirection;
  confidence?: number;
  size?: "sm" | "md" | "lg";
}

export function SignalBadge({ direction, confidence, size = "md" }: SignalBadgeProps) {
  return (
    <span className={`signal-badge signal-badge--${direction.toLowerCase()} signal-badge--${size}`}>
      <span className="signal-badge__dot" aria-hidden="true" />
      <span>{directionLabel(direction)}</span>
      {confidence !== undefined ? (
        <span className="signal-badge__confidence">{confidence}%</span>
      ) : null}
    </span>
  );
}
