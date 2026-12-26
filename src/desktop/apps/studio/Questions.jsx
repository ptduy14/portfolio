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

function QuestionDetail({ q, studio, onTeach, onReplay, onDelete, onStatus }) {
  const topics = [...new Set([...studio.topics, q.topic])];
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

      {q.status === "open" && (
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
            topics={topics}
            submitLabel="Add fact and ask again"
            onSubmit={(text, topic) => onTeach(q, text, topic)}
          />
        </section>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        {q.status !== "open" && <Button onClick={() => onReplay(q.question)}>Ask it in the playground</Button>}
        {q.status === "open" && <Button onClick={() => onStatus(q, "closed")}>Close without a fact</Button>}
        {q.status === "closed" && <Button onClick={() => onStatus(q, "open")}>Move back to open</Button>}
        <DeleteButton key={q.id} question="Delete this question?" onDelete={() => onDelete(q)} />
      </div>
    </>
  );
}

export default function Questions({ studio, narrow, nav, setNav, goTo }) {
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
  const changeStatus = (q, status) => {
    studio.setStatus(q.id, status);
    setNav({ filter: status === "open" ? "open" : "done", questionId: q.id });
  };
  const remove = (q) => {
    studio.deleteQuestion(q.id);
    setNav({ questionId: null });
  };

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
                : "Questions you teach or close show up here."}
            </p>
          )}
        </>
      }
    >
      {shown ? (
        <QuestionDetail
          q={shown}
          studio={studio}
          onTeach={teach}
          onReplay={(question) => goTo("playground", { prompt: question })}
          onDelete={remove}
          onStatus={changeStatus}
        />
      ) : (
        <p className="text-sm text-text-body">Pick a question to see what the agent said.</p>
      )}
    </ListDetail>
  );
}
