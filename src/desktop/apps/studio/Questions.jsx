import { useState } from "react";
import { Button, DeleteButton, FactForm, ListDetail, ListItem, StatusLabel, questionStatus } from "./ui";

const FILTERS = [
  { id: "open", label: "Need an answer", match: (q) => q.status === "open" },
  { id: "done", label: "Done", match: (q) => q.status !== "open" },
];
const RATING = { up: "Rated helpful", down: "Rated not helpful" };

function Answer({ title, children, className = "" }) {
  return (
    <div className={`min-w-[200px] flex-1 px-4 py-3.5 ${className}`}>
      <div className="mb-1 text-xs text-text-dim">{title}</div>
      <p className="text-[15px] leading-relaxed text-text">{children}</p>
    </div>
  );
}

// Marks that still matter: a good answer that nobody disliked has nothing to reopen.
const canReopen = (q) => q.status === "closed" && (q.result !== "answered" || q.rating === "down");

// Without onTeach the screen only sorts questions: teaching and replaying are left out.
function QuestionDetail({ q, topics = [], busy, onTeach, onReplay, onDelete, onStatus }) {
  return (
    <>
      <h2 className="text-xl font-bold leading-snug text-text">{q.question}</h2>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 text-xs text-text-dim">
        <StatusLabel kind={questionStatus(q)} />
        <span>{q.askedAt}</span>
        {q.rating && <span>{RATING[q.rating]}</span>}
      </div>

      {q.context && (
        <p className="mt-4 text-sm text-text-body">
          <span className="block text-xs text-text-dim">Asked just before</span>
          {q.context}
        </p>
      )}

      {q.status === "taught" ? (
        <div className="mt-4 flex flex-wrap overflow-hidden rounded-card border">
          <Answer title="Before">{q.answer}</Answer>
          <Answer title="After the new fact" className="bg-surface">
            {q.newAnswer}
          </Answer>
        </div>
      ) : (
        <p className="mt-4 text-[15px] leading-relaxed text-text">
          <span className="block text-xs text-text-dim">What the agent said</span>
          {q.answer}
        </p>
      )}

      {onTeach && q.status === "open" && (
        <section className="mt-5 rounded-card border p-4">
          <h3 className="font-bold text-text">Teach the agent</h3>
          <p className="mb-3 text-sm text-text-body">
            A fact is one short sentence, written the way I would say it. Edit this one or keep it.
          </p>
          <FactForm
            key={q.id}
            label="New fact"
            initialText={q.suggestedFact}
            initialTopic={q.topic}
            topics={[...new Set([...topics, q.topic])]}
            submitLabel="Add fact and ask again"
            onSubmit={(text, topic) => onTeach(q, text, topic)}
          />
        </section>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        {onReplay && q.status !== "open" && (
          <Button onClick={() => onReplay(q.question)}>Ask it in the playground</Button>
        )}
        {q.status === "open" && (
          <Button disabled={busy} onClick={() => onStatus(q, "closed")}>
            {onTeach ? "Close without a fact" : "Mark as done"}
          </Button>
        )}
        {canReopen(q) && (
          <Button disabled={busy} onClick={() => onStatus(q, "open")}>
            Move back to open
          </Button>
        )}
        <DeleteButton
          key={q.id}
          question={onTeach ? "Delete this question?" : "Delete it for good?"}
          disabled={busy}
          onDelete={() => onDelete(q)}
        />
      </div>
    </>
  );
}

export default function Questions({ studio, narrow, nav, setNav, goTo }) {
  const [busy, setBusy] = useState(false);
  const canTeach = Boolean(studio.addFact);
  // Without a chosen filter, use the one that holds the question we were sent to.
  const target = studio.questions.find((q) => q.id === nav.questionId);
  const filter = FILTERS.find((f) => (nav.filter ? f.id === nav.filter : target && f.match(target))) || FILTERS[0];
  const list = studio.questions.filter(filter.match);
  const selected = list.find((q) => q.id === nav.questionId);
  const shown = selected || (narrow ? null : list[0]);

  const teach = (q, text, topic) => {
    studio.addFact({ text, topic, questionId: q.id });
    setNav({ filter: "done", questionId: q.id });
  };
  // Real questions are saved over the network: act once at a time, and stay put when it fails (false).
  const save = async (run, next) => {
    setBusy(true);
    const ok = await run();
    setBusy(false);
    if (ok !== false) setNav(next);
  };
  const changeStatus = (q, status) =>
    save(
      () => studio.setStatus(q.id, status),
      // The demo follows the question; with real ones, stay in the list to handle the next.
      canTeach ? { filter: status === "open" ? "open" : "done", questionId: q.id } : { questionId: null },
    );
  const remove = (q) => save(() => studio.deleteQuestion(q.id), { questionId: null });

  return (
    <ListDetail
      narrow={narrow}
      open={Boolean(shown)}
      onBack={() => setNav({ questionId: null })}
      backLabel="Back to questions"
      list={
        <>
          <div className="sticky top-0 flex flex-wrap gap-1 border-b bg-window p-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f === filter}
                onClick={() => setNav({ filter: f.id, questionId: null })}
                className={`rounded-control px-2.5 py-2 text-sm transition-colors ${
                  f === filter ? "bg-surface-hover font-semibold text-text" : "text-text-body hover:bg-surface"
                }`}
              >
                {f.label} ({studio.questions.filter(f.match).length})
              </button>
            ))}
          </div>
          {list.map((q) => (
            <ListItem key={q.id} active={q === shown} onClick={() => setNav({ questionId: q.id })}>
              <span className="mb-1 block text-sm text-text">{q.question}</span>
              <span className="flex flex-wrap gap-x-3 text-xs text-text-dim">
                <StatusLabel kind={questionStatus(q)} />
                {q.askedAt}
              </span>
            </ListItem>
          ))}
          {!list.length && (
            <p className="p-4 text-sm text-text-body">
              {filter.id === "open"
                ? "Every saved question has an answer."
                : `Questions you ${canTeach ? "teach or close" : "mark as done"} show up here.`}
            </p>
          )}
          {studio.hasMore && (
            <p className="p-4 text-xs text-text-dim">Showing the first {studio.questions.length} questions.</p>
          )}
        </>
      }
    >
      {shown ? (
        <QuestionDetail
          q={shown}
          topics={studio.topics}
          busy={busy}
          onTeach={canTeach ? teach : undefined}
          onReplay={goTo && ((question) => goTo("playground", { prompt: question }))}
          onDelete={remove}
          onStatus={changeStatus}
        />
      ) : (
        <p className="text-sm text-text-body">Pick a question to see what the agent said.</p>
      )}
    </ListDetail>
  );
}
