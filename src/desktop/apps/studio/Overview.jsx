import { ChangeEntry } from "./Changes";
import { Button, Page, StatusLabel, TextButton } from "./ui";

function Step({ title, where, children }) {
  return (
    <li className="flex flex-wrap gap-x-4 gap-y-1 border-b px-4 py-3.5 last:border-b-0 last:bg-surface">
      <div className="w-full flex-none sm:w-40">
        <div className="text-sm font-semibold text-text">{title}</div>
        <div className="text-xs text-text-dim">{where}</div>
      </div>
      <div className="min-w-[200px] flex-1 text-[15px] leading-relaxed text-text">{children}</div>
    </li>
  );
}

// Visitor view: follows one sample question from gap to answer, and says what is real.
export default function Overview({ studio, example, goTo, onAskAgent }) {
  const open = studio.questions.filter((q) => q.status === "open").length;
  const latest = studio.changes[0];

  return (
    <Page
      title="See how I teach my agent without a deploy"
      lead="The chat on this site answers from short facts. When it can't answer, I add a fact in this app and the next visitor gets the answer. Here is that loop with a small sample."
    >
      <ol className="my-5 overflow-hidden rounded-card border">
        <Step title="1. Someone asks" where="In the chat">
          {example.question}
        </Step>
        <Step title="2. The agent has a gap" where="Saved for review">
          {example.answer}
          <div>
            <StatusLabel kind="missing" />
          </div>
        </Step>
        <Step title="3. Add one fact" where="In this app">
          {example.suggestedFact}
        </Step>
        <Step title="4. The agent answers" where="Right away">
          {example.suggestedFact}
          <div>
            <StatusLabel kind="answered" />
          </div>
        </Step>
      </ol>

      <div className="flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => goTo("questions", { questionId: example.id })}>
          Try this step yourself
        </Button>
        <Button onClick={onAskAgent}>Ask my real agent</Button>
      </div>

      <h3 className="mt-8 font-bold text-text">What is real here</h3>
      <div className="mt-2 flex flex-wrap gap-x-7 gap-y-4 text-sm leading-relaxed text-text-body">
        <div className="min-w-[220px] flex-1">
          <h4 className="font-semibold text-text">In this demo</h4>
          <p>
            A few facts from the pages of this portfolio, with example questions and simulated answers. Your changes
            stay in this tab.
          </p>
        </div>
        <div className="min-w-[220px] flex-1">
          <h4 className="font-semibold text-text">In my own copy</h4>
          <p>
            The facts my agent really uses and the questions visitors asked. Only I can see or change those, after
            signing in.
          </p>
        </div>
      </div>

      <h3 className="mt-8 font-bold text-text">In the sample now</h3>
      <p className="mt-1 text-sm text-text-body">
        <TextButton onClick={() => goTo("knowledge")}>
          {studio.facts.length} facts in {studio.topics.length} topics
        </TextButton>
        {" · "}
        <TextButton onClick={() => goTo("questions")}>
          {open === 1 ? "1 question needs" : `${open} questions need`} an answer
        </TextButton>
      </p>
      {latest && <ChangeEntry change={latest} />}
    </Page>
  );
}
