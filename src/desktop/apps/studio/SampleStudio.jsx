import { useContext, useState } from "react";
import { ToastContext } from "../../../context/ToastContext";
import { useDesktop } from "../../DesktopProvider";
import Changes from "./Changes";
import Knowledge from "./Knowledge";
import Overview from "./Overview";
import Playground from "./Playground";
import Questions from "./Questions";
import { SAMPLE_QUESTIONS } from "./sample-data";
import StudioFrame from "./StudioFrame";
import { TextButton } from "./ui";
import { useSampleStudio } from "./useSampleStudio";

const TABS = [
  { id: "overview", label: "Overview", icon: "studio" },
  { id: "questions", label: "Questions", icon: "question" },
  { id: "knowledge", label: "Knowledge", icon: "book" },
  { id: "playground", label: "Playground", icon: "terminal" },
  { id: "changes", label: "Changes", icon: "clock" },
];

export default function SampleStudio() {
  const studio = useSampleStudio();
  const { openApp } = useDesktop();
  const { handleShowingToast } = useContext(ToastContext);
  const [tab, setTab] = useState("overview");
  const [nav, setNavState] = useState({});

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
    nav,
    setNav: (patch) => setNavState((n) => ({ ...n, ...patch })),
    goTo,
    notify: (text) => handleShowingToast(text, "Agent Studio"),
  };

  return (
    <StudioFrame
      tone="--warning"
      badge="Demo"
      notice={
        <>
          <strong className="font-semibold text-text">Sample data.</strong> Try anything: it stays in this tab and never
          reaches my real agent.
        </>
      }
      actions={studio.dirty && <TextButton onClick={reset}>Start over</TextButton>}
      tabs={TABS.map((t) => (t.id === "questions" ? { ...t, count: openCount } : t))}
      activeTab={tab}
      onTab={goTo}
    >
      {(narrow) => (
        <>
          {tab === "overview" && (
            <Overview {...view} example={SAMPLE_QUESTIONS[0]} onAskAgent={() => openApp("askme")} />
          )}
          {tab === "questions" && <Questions {...view} narrow={narrow} />}
          {tab === "knowledge" && <Knowledge {...view} narrow={narrow} />}
          {tab === "playground" && <Playground {...view} />}
          {tab === "changes" && <Changes {...view} />}
        </>
      )}
    </StudioFrame>
  );
}
