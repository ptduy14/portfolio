import { useState } from "react";
import { Button, Page, StatusLabel, TextButton } from "./ui";

function Stage({ number, title, children }) {
  return (
    <li className="flex gap-3.5">
      <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-surface-hover text-xs font-bold text-text">
        {number}
      </span>
      <div className="min-w-0 flex-1 pb-6">
        <h3 className="font-bold text-text">{title}</h3>
        {children}
      </div>
    </li>
  );
}

function Match({ fact, score }) {
  return (
    <li className="flex items-center gap-3 py-1 text-sm">
      <span className="w-9 flex-none tabular-nums text-text">{score.toFixed(2)}</span>
      <span className="hidden h-1.5 w-16 flex-none overflow-hidden rounded-full bg-surface-hover sm:block">
        <span className="block h-full rounded-full bg-accent" style={{ width: `${score * 100}%` }} />
      </span>
      <span className="min-w-0 flex-1 text-text-body">{fact.text}</span>
    </li>
  );
}

export default function Playground({ studio, nav, goTo }) {
  const [text, setText] = useState(nav.prompt || "");
  const [run, setRun] = useState(() => (nav.prompt ? studio.ask(nav.prompt) : null));
  const [error, setError] = useState(false);

  const ask = (question) => {
    setText(question);
    if (!question.trim()) return setError(true);
    setError(false);
    setRun(studio.ask(question.trim()));
  };

  return (
    <Page
      title="Ask, and see where the answer comes from"
      lead="This demo runs in your browser and picks from the sample facts. Change a fact, then ask again."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(text);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={text}
          maxLength={500}
          onChange={(e) => {
            setText(e.target.value);
            setError(false);
          }}
          aria-label="Question"
          aria-invalid={error}
          aria-describedby="playground-error"
          placeholder="Ask about my work"
          className="min-w-0 flex-1 rounded-control border border-strong bg-window px-3 py-2 text-sm text-text outline-none focus:border-[color:var(--accent)]"
        />
        <Button type="submit" variant="primary">
          Ask
        </Button>
      </form>
      <p id="playground-error" aria-live="polite" className="min-h-[18px] text-xs text-destructive">
        {error ? "Write a question first." : ""}
      </p>
      <div className="flex flex-wrap gap-2">
        {studio.prompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => ask(p)}
            className="rounded-full border border-strong px-3 py-1.5 text-left text-sm text-text transition-colors hover:bg-surface-hover"
          >
            {p}
          </button>
        ))}
      </div>

      {run && (
        <ol className="mt-6">
          <Stage number={1} title="Find the closest facts">
            <p className="text-xs text-text-dim">A closer meaning scores higher.</p>
            <ul className="mt-2">
              {run.matches.map((m) => (
                <Match key={m.fact.id} {...m} />
              ))}
            </ul>
          </Stage>
          <Stage number={2} title="Write the answer">
            <p className="mt-1 text-[15px] leading-relaxed text-text">{run.answer}</p>
          </Stage>
          <Stage number={3} title="Check it">
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-text-dim">
              <StatusLabel kind={run.answered ? "answered" : "missing"} />
              Simulated, no AI was called
            </p>
            {!run.answered && (
              <TextButton onClick={() => goTo("questions")}>See questions that need an answer</TextButton>
            )}
          </Stage>
        </ol>
      )}
    </Page>
  );
}
