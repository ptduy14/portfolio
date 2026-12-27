import { useId, useState } from "react";

const BUTTON = {
  primary: "border-transparent bg-accent text-text-on-accent hover:bg-accent-hover",
  plain: "text-text hover:bg-surface-hover",
};

export function Button({ variant = "plain", className = "", ...props }) {
  return (
    <button
      type="button"
      className={`rounded-control border border-strong px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-60 ${BUTTON[variant]} ${className}`}
      {...props}
    />
  );
}

export function TextButton({ className = "", ...props }) {
  return (
    <button
      type="button"
      className={`py-1 text-sm font-semibold text-text-body underline decoration-transparent underline-offset-4 transition-colors hover:text-text hover:decoration-current disabled:opacity-60 ${className}`}
      {...props}
    />
  );
}

const STATUS = {
  taught: ["bg-success", "Taught"],
  answered: ["bg-success", "Answered"],
  partial: ["bg-warning", "Part of an answer"],
  missing: ["bg-destructive", "No answer"],
};

// kind: taught | answered | partial | missing
export function StatusLabel({ kind }) {
  const [dot, label] = STATUS[kind];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text">
      <span className={`h-2 w-2 flex-none rounded-full ${dot}`} />
      {label}
    </span>
  );
}

export const questionStatus = (q) => (q.status === "taught" ? "taught" : q.result);

const FIELD =
  "w-full rounded-control border border-strong bg-window px-3 py-2 text-sm text-text outline-none focus:border-[color:var(--accent)]";

// Writes one fact. With `topics` it also asks which topic the fact belongs to.
export function FactForm({ label, initialText = "", initialTopic, topics, submitLabel, onSubmit, onCancel }) {
  const id = useId();
  const [text, setText] = useState(initialText);
  const [topic, setTopic] = useState(initialTopic);
  const [error, setError] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return setError(true);
    onSubmit(text.trim(), topic);
  };

  return (
    <form onSubmit={submit}>
      <label htmlFor={`${id}-text`} className="mb-1 block text-sm font-semibold text-text">
        {label}
      </label>
      <textarea
        id={`${id}-text`}
        value={text}
        rows={3}
        maxLength={400}
        placeholder="I am…"
        aria-invalid={error}
        aria-describedby={`${id}-error`}
        onChange={(e) => {
          setText(e.target.value);
          setError(false);
        }}
        className={`${FIELD} resize-y`}
      />
      <p id={`${id}-error`} aria-live="polite" className="min-h-[18px] text-xs text-destructive">
        {error ? "Write the fact first." : ""}
      </p>
      {topics && (
        <>
          <label htmlFor={`${id}-topic`} className="mb-1 block text-sm font-semibold text-text">
            Topic
          </label>
          <select
            id={`${id}-topic`}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className={`${FIELD} mb-3`}
          >
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
        {onCancel && <Button onClick={onCancel}>Cancel</Button>}
      </div>
    </form>
  );
}

// A delete button that asks once more in place.
export function DeleteButton({ question, disabled, onDelete }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <TextButton onClick={() => setAsking(true)}>Delete</TextButton>;
  return (
    <span className="inline-flex flex-wrap items-center gap-x-3">
      <span className="text-sm text-text">{question}</span>
      <TextButton className="!text-destructive" disabled={disabled} onClick={onDelete}>
        Delete
      </TextButton>
      <TextButton autoFocus onClick={() => setAsking(false)}>
        Keep
      </TextButton>
    </span>
  );
}

export function Page({ title, lead, children }) {
  return (
    <div className="max-w-3xl px-5 py-6 sm:px-7">
      <h2 className="text-xl font-bold leading-snug text-text">{title}</h2>
      {lead && <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-text-body">{lead}</p>}
      {children}
    </div>
  );
}

// List on the left, detail on the right; a narrow window shows one of them at a time.
export function ListDetail({ narrow, open, onBack, backLabel, list, children }) {
  return (
    <div className="flex h-full">
      {(!narrow || !open) && (
        <div className={`overflow-auto ${narrow ? "w-full" : "w-[38%] min-w-[220px] flex-none border-r"}`}>{list}</div>
      )}
      {(!narrow || open) && (
        <div className="min-w-0 flex-1 overflow-auto px-5 py-5 sm:px-6">
          {narrow && (
            <TextButton className="mb-3" onClick={onBack}>
              {backLabel}
            </TextButton>
          )}
          {children}
        </div>
      )}
    </div>
  );
}

export function ListItem({ active, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`block w-full border-b px-4 py-3 text-left transition-colors ${
        active ? "bg-surface-hover" : "hover:bg-surface"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}
