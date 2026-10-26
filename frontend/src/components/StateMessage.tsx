interface StateMessageProps {
  kind: "loading" | "error" | "empty";
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateMessage({
  kind,
  title,
  description,
  actionLabel,
  onAction,
}: StateMessageProps) {
  return (
    <div className={`state-message state-message--${kind}`} role={kind === "error" ? "alert" : "status"}>
      {kind === "loading" ? <span className="state-message__spinner" aria-hidden="true" /> : null}
      <strong>{title}</strong>
      {description !== undefined ? <p>{description}</p> : null}
      {actionLabel !== undefined && onAction !== undefined ? (
        <button type="button" className="button button--ghost" onClick={onAction}>
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
