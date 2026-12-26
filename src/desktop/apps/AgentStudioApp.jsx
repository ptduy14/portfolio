import { useContext, useEffect, useRef, useState } from "react";
import { ToastContext } from "../../context/ToastContext";
import { useDesktop } from "../DesktopProvider";
import { Icon } from "../shell/icons";
import Changes from "./studio/Changes";
import Knowledge from "./studio/Knowledge";
import Overview from "./studio/Overview";
import Playground from "./studio/Playground";
import Questions from "./studio/Questions";
import { SAMPLE_QUESTIONS } from "./studio/sample-data";
import { TextButton } from "./studio/ui";
import { useSampleStudio } from "./studio/useSampleStudio";

const TABS = [
  { id: "overview", label: "Overview", icon: "studio" },
  { id: "questions", label: "Questions", icon: "question" },
  { id: "knowledge", label: "Knowledge", icon: "book" },
  { id: "playground", label: "Playground", icon: "terminal" },
  { id: "changes", label: "Changes", icon: "clock" },
];
const NARROW_WIDTH = 680;

// Follows the window's own width, since windows can be resized independently of the screen.
function useNarrow(ref) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < NARROW_WIDTH));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return narrow;
}

export default function AgentStudioApp() {
  const rootRef = useRef(null);
  const narrow = useNarrow(rootRef);
  const studio = useSampleStudio();
  const { openApp } = useDesktop();
  const { handleShowingToast } = useContext(ToastContext);
  const [tab, setTab] = useState("overview");
  const [nav, setNavState] = useState({});

  const setNav = (patch) => setNavState((n) => ({ ...n, ...patch }));
  const goTo = (id, target = {}) => {
    setNavState(target);
    setTab(id);
  };
  const reset = () => {
    studio.reset();
    goTo("overview");
  };

  const openCount = studio.questions.filter((q) => q.status === "open").length;
  const view = {
    studio,
    narrow,
    nav,
    setNav,
    goTo,
    notify: (text) => handleShowingToast(text, "Agent Studio"),
  };

  return (
    <div ref={rootRef} className="flex h-full flex-col bg-window">
      <div
        className="flex min-h-[44px] flex-none flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2 text-sm text-text-body"
        style={{ background: "color-mix(in srgb, var(--warning) 12%, var(--bg-window))" }}
      >
        <span className="rounded-full border border-warning px-2 py-0.5 text-xs font-semibold text-text">Demo</span>
        <span className="min-w-[200px] flex-1">
          <strong className="font-semibold text-text">Sample data.</strong> Try anything: it stays in this tab and never
          reaches my real agent.
        </span>
        {studio.dirty && <TextButton onClick={reset}>Start over</TextButton>}
      </div>

      <div className={`flex min-h-0 flex-1 ${narrow ? "flex-col" : ""}`}>
        <nav
          aria-label="Agent Studio"
          className={`flex-none gap-1 bg-headerbar ${
            narrow ? "grid grid-cols-5 border-b p-1" : "flex w-44 flex-col border-r p-2"
          }`}
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => goTo(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`relative flex items-center rounded-control py-2 transition-colors ${
                narrow ? "flex-col gap-1 text-[11px] font-medium" : "gap-2.5 px-3 text-left text-sm"
              } ${tab === t.id ? "bg-accent text-text-on-accent" : "text-text-body hover:bg-surface-hover"}`}
            >
              <Icon name={t.icon} size={17} className="flex-none" />
              {t.label}
              {t.id === "questions" && openCount > 0 && (
                <span className={narrow ? "absolute left-1/2 top-1 ml-3 text-[11px]" : "ml-auto text-xs"}>
                  {openCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="min-h-0 min-w-0 flex-1 overflow-auto">
          {tab === "overview" && (
            <Overview {...view} example={SAMPLE_QUESTIONS[0]} onAskAgent={() => openApp("askme")} />
          )}
          {tab === "questions" && <Questions {...view} />}
          {tab === "knowledge" && <Knowledge {...view} />}
          {tab === "playground" && <Playground {...view} />}
          {tab === "changes" && <Changes {...view} />}
        </div>
      </div>
    </div>
  );
}
