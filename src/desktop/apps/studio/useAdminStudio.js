import { useCallback, useEffect, useRef, useState } from "react";
import { fetchQuestions, removeQuestion, updateQuestion } from "../../../services/adminService";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

// A good answer the visitor liked is kept as an example; there is nothing to do about it.
const isSettled = (row) => row.status === "done" || (row.result === "answered" && row.rating !== "down");

const toQuestion = (row) => ({
  id: row.id,
  question: row.question,
  context: row.context,
  answer: row.answer,
  result: row.result,
  rating: row.rating,
  status: isSettled(row) ? "closed" : "open",
  askedAt: dateFormat.format(new Date(row.created_at)),
});

// Visitors' real questions, in the same shape as useSampleStudio. Needs a signed-in owner.
export function useAdminStudio({ notify, signOut }) {
  const [questions, setQuestions] = useState(null); // null until the first load works
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Runs one request; resolves to false when it failed.
  const attempt = useCallback(
    async (run, failText) => {
      try {
        await run();
        return true;
      } catch (err) {
        if (err.kind === "signed_out") {
          signOut();
          notify("You are signed out. Type `login` in the terminal to sign in again.");
        } else notify(failText);
        return false;
      }
    },
    [notify, signOut],
  );

  const load = useCallback(async () => {
    setLoading(true);
    await attempt(async () => {
      const data = await fetchQuestions();
      if (!mounted.current) return;
      setQuestions(data.questions.map(toQuestion));
      setHasMore(data.hasMore);
    }, "Couldn't load the questions.");
    if (mounted.current) setLoading(false);
  }, [attempt]);

  useEffect(() => {
    load();
    // Only when the app opens; Refresh covers the rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStatus = (id, status) =>
    attempt(async () => {
      const { question } = await updateQuestion(id, status === "closed" ? "done" : "new");
      setQuestions((list) => list.map((q) => (q.id === id ? toQuestion(question) : q)));
    }, "Couldn't save that. Try again.");

  const deleteQuestion = (id) =>
    attempt(async () => {
      await removeQuestion(id);
      setQuestions((list) => list.filter((q) => q.id !== id));
    }, "Couldn't delete that. Try again.");

  return { questions, hasMore, loading, load, setStatus, deleteQuestion };
}
