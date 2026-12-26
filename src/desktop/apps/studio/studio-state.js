// Pure state rules for the Agent Studio demo: facts, saved questions and the change history.
import { NO_ANSWER, SAMPLE_ANSWERS, SAMPLE_CHANGES, SAMPLE_FACTS, SAMPLE_QUESTIONS } from "./sample-data";

const keyOf = (question) => question.trim().toLowerCase();

export const createState = () => ({
  facts: SAMPLE_FACTS,
  questions: SAMPLE_QUESTIONS,
  changes: SAMPLE_CHANGES,
  answers: SAMPLE_ANSWERS, // question → id of the fact that answers it
  nextId: 1,
  dirty: false,
});

const withChange = (state, change) => ({
  ...state,
  changes: [{ id: `c-${state.nextId}`, changedAt: "Just now", ...change }, ...state.changes],
  nextId: state.nextId + 1,
  dirty: true,
});

const patchQuestion = (state, id, patch) => ({
  ...state,
  questions: state.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
  dirty: true,
});

function addFact(state, { text, topic, questionId }) {
  const fact = { id: `fact-${state.nextId}`, topic, text };
  const next = withChange(
    { ...state, facts: [...state.facts, fact] },
    { type: "Added", factId: fact.id, topic, after: text, questionId },
  );
  const question = state.questions.find((q) => q.id === questionId);
  if (!question) return next;
  return patchQuestion({ ...next, answers: { ...next.answers, [keyOf(question.question)]: fact.id } }, questionId, {
    status: "taught",
    newAnswer: text,
  });
}

function undo(state, changeId) {
  const change = state.changes.find((c) => c.id === changeId);
  if (!change || !canUndo(state.changes, change)) return state;
  let facts = state.facts;
  if (change.type === "Added") facts = facts.filter((f) => f.id !== change.factId);
  if (change.type === "Edited") facts = facts.map((f) => (f.id === change.factId ? { ...f, text: change.before } : f));
  if (change.type === "Deleted") {
    facts = [...facts];
    facts.splice(change.index, 0, { id: change.factId, topic: change.topic, text: change.before });
  }
  const next = {
    ...state,
    facts,
    changes: state.changes.filter((c) => c.id !== changeId),
    dirty: true,
  };
  return change.questionId ? patchQuestion(next, change.questionId, { status: "open", newAnswer: undefined }) : next;
}

// Only the newest change of a fact can be undone; older ones no longer match its current text.
export const canUndo = (changes, change) => changes.find((c) => c.factId === change.factId)?.id === change.id;

export function studioReducer(state, action) {
  switch (action.type) {
    case "ADD_FACT":
      return addFact(state, action);
    case "EDIT_FACT": {
      const fact = state.facts.find((f) => f.id === action.id);
      if (!fact || fact.text === action.text) return state;
      return withChange(
        {
          ...state,
          facts: state.facts.map((f) => (f.id === fact.id ? { ...f, text: action.text } : f)),
        },
        { type: "Edited", factId: fact.id, topic: fact.topic, before: fact.text, after: action.text },
      );
    }
    case "DELETE_FACT": {
      const index = state.facts.findIndex((f) => f.id === action.id);
      if (index < 0) return state;
      const fact = state.facts[index];
      return withChange(
        { ...state, facts: state.facts.filter((f) => f.id !== fact.id) },
        { type: "Deleted", factId: fact.id, topic: fact.topic, before: fact.text, index },
      );
    }
    case "UNDO":
      return undo(state, action.id);
    case "SET_STATUS":
      return patchQuestion(state, action.id, { status: action.status });
    case "DELETE_QUESTION":
      return { ...state, questions: state.questions.filter((q) => q.id !== action.id), dirty: true };
    case "RESET":
      return createState();
    default:
      return state;
  }
}

const COMMON_WORDS = new Set(
  "a about an and are be been can did do does for have how i in is it me my of on or tell that the this to use used was were what which who with you your".split(
    " ",
  ),
);

function wordsOf(text) {
  const words = text.toLowerCase().match(/[\p{L}\d]+/gu) || [];
  return words
    .map((w) => (w === "built" ? "build" : w.replace(/s$/, "")))
    .filter((w) => w.length > 1 && !COMMON_WORDS.has(w));
}

// Imitates the agent in the browser: rank facts by shared words, then answer with the best ones.
export function simulateAnswer(state, question) {
  const asked = wordsOf(question);
  const ranked = state.facts
    .map((fact) => {
      const words = new Set(wordsOf(`${fact.topic} ${fact.text}`));
      const share = asked.length ? asked.filter((w) => words.has(w)).length / asked.length : 0;
      return { fact, share, score: 0.34 + 0.5 * share };
    })
    .sort((a, b) => b.score - a.score);

  const known = state.facts.find((f) => f.id === state.answers[keyOf(question)]);
  const used = known
    ? [known]
    : ranked
        .filter((r) => r.share >= 0.5)
        .slice(0, 2)
        .map((r) => r.fact);

  const matches = [
    ...used.map((fact, i) => ({ fact, score: 0.86 - i * 0.04 })),
    ...ranked.filter((r) => !used.includes(r.fact)).map((r) => ({ fact: r.fact, score: Math.min(r.score, 0.52) })),
  ].slice(0, 5);

  return {
    question,
    matches,
    answered: used.length > 0,
    answer: used.length ? used.map((f) => f.text).join(" ") : NO_ANSWER,
  };
}
