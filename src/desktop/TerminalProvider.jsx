import { createContext, useContext, useRef, useState } from "react";

// Persistent terminal log (survives closing/reopening the Ask Me app).
// entry = { id, kind: 'banner'|'system'|'user'|'agent'|'tool'|'sources'|'feedback'|'think'|'output', text, ...extra }
const MEMORY_MESSAGES = 6; // the backend reads at most this many

const TerminalContext = createContext(null);

export function TerminalProvider({ children }) {
  const [log, setLog] = useState([]);
  const [initialized, setInitialized] = useState(false);
  const idRef = useRef(0);
  const memoryRef = useRef([]); // finished questions and answers, sent along so follow-ups make sense

  // Message prepared for the Contact form when a question could not be answered here.
  const [contactDraft, setContactDraft] = useState("");

  const pushEntry = (kind, text = "", extra) => {
    const id = ++idRef.current;
    setLog((l) => [...l, { id, kind, text, ...extra }]);
    return id;
  };
  const patchEntry = (id, patch) => setLog((l) => l.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const updateEntry = (id, text) => patchEntry(id, { text });
  const removeEntry = (id) => setLog((l) => l.filter((e) => e.id !== id));
  const clearLog = () => {
    setLog([]);
    memoryRef.current = [];
  };

  const getMemory = () => memoryRef.current;
  const remember = (question, answer) => {
    memoryRef.current = [
      ...memoryRef.current,
      { role: "user", content: question },
      { role: "assistant", content: answer },
    ].slice(-MEMORY_MESSAGES);
  };

  return (
    <TerminalContext.Provider
      value={{
        log,
        pushEntry,
        updateEntry,
        patchEntry,
        removeEntry,
        clearLog,
        getMemory,
        remember,
        contactDraft,
        setContactDraft,
        initialized,
        setInitialized,
      }}
    >
      {children}
    </TerminalContext.Provider>
  );
}

export const useTerminal = () => useContext(TerminalContext);
