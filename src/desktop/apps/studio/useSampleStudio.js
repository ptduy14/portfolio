import { useEffect, useMemo, useReducer } from "react";
import { SAMPLE_PROMPTS } from "./sample-data";
import { canUndo, createState, simulateAnswer, studioReducer } from "./studio-state";

// Kept outside React so closing or minimizing the window doesn't lose the visitor's changes.
let savedState = null;

// Everything the Agent Studio screens need, backed by sample data in this browser tab only.
export function useSampleStudio() {
  const [state, dispatch] = useReducer(studioReducer, null, () => savedState || createState());

  useEffect(() => {
    savedState = state;
  }, [state]);

  return useMemo(
    () => ({
      facts: state.facts,
      questions: state.questions,
      changes: state.changes.map((c) => ({ ...c, undoable: canUndo(state.changes, c) })),
      topics: [...new Set(state.facts.map((f) => f.topic))],
      prompts: SAMPLE_PROMPTS,
      dirty: state.dirty,
      addFact: (fact) => dispatch({ type: "ADD_FACT", ...fact }),
      editFact: (id, text) => dispatch({ type: "EDIT_FACT", id, text }),
      deleteFact: (id) => dispatch({ type: "DELETE_FACT", id }),
      undo: (id) => dispatch({ type: "UNDO", id }),
      setStatus: (id, status) => dispatch({ type: "SET_STATUS", id, status }),
      deleteQuestion: (id) => dispatch({ type: "DELETE_QUESTION", id }),
      reset: () => dispatch({ type: "RESET" }),
      ask: (question) => simulateAnswer(state, question),
    }),
    [state],
  );
}
