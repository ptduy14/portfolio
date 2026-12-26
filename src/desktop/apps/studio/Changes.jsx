import { Page, TextButton } from "./ui";

function Line({ label, children }) {
  return (
    <div className="mt-1 flex gap-3 text-sm">
      <span className="w-12 flex-none text-text-dim">{label}</span>
      <span className="min-w-0 flex-1">{children}</span>
    </div>
  );
}

export function ChangeEntry({ change, onUndo }) {
  return (
    <div className="border-b py-4 last:border-b-0">
      <div className="text-sm">
        <span className="font-semibold text-text">
          {change.type} a fact in {change.topic}
        </span>
        <span className="ml-2 text-xs text-text-dim">{change.changedAt}</span>
      </div>
      {change.before && (
        <Line label="Before">
          <del className="text-text-dim">{change.before}</del>
        </Line>
      )}
      {change.after && (
        <Line label={change.before ? "After" : "Fact"}>
          <span className="text-text">{change.after}</span>
        </Line>
      )}
      {onUndo && change.undoable && (
        <TextButton className="mt-1" onClick={onUndo}>
          Undo
        </TextButton>
      )}
    </div>
  );
}

export default function Changes({ studio }) {
  return (
    <Page title="Every change, and how to take it back" lead="Changes you make in this demo show up here first.">
      <div className="mt-3">
        {studio.changes.map((c) => (
          <ChangeEntry key={c.id} change={c} onUndo={() => studio.undo(c.id)} />
        ))}
        {!studio.changes.length && <p className="text-sm text-text-body">Nothing has changed yet.</p>}
      </div>
    </Page>
  );
}
