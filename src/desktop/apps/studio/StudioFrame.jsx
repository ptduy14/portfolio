import { useEffect, useRef, useState } from "react";
import { Icon } from "../../shell/icons";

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

function TabButton({ tab, active, narrow, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`relative flex items-center rounded-control py-2 transition-colors ${
        narrow ? "flex-col gap-1 text-[11px] font-medium" : "gap-2.5 px-3 text-left text-sm"
      } ${active ? "bg-accent text-text-on-accent" : "text-text-body hover:bg-surface-hover"}`}
    >
      <Icon name={tab.icon} size={17} className="flex-none" />
      {tab.label}
      {tab.count > 0 && (
        <span className={narrow ? "absolute left-1/2 top-1 ml-3 text-[11px]" : "ml-auto text-xs"}>{tab.count}</span>
      )}
    </button>
  );
}

// The strip that says whose data this is, the tabs, and the open screen: children(narrow).
export default function StudioFrame({ tone, badge, notice, actions, tabs, activeTab, onTab, children }) {
  const rootRef = useRef(null);
  const narrow = useNarrow(rootRef);
  return (
    <div ref={rootRef} className="flex h-full flex-col bg-window">
      <div
        className="flex min-h-[44px] flex-none flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2 text-sm text-text-body"
        style={{ background: `color-mix(in srgb, var(${tone}) 12%, var(--bg-window))` }}
      >
        <span
          className="rounded-full border px-2 py-0.5 text-xs font-semibold text-text"
          style={{ borderColor: `var(${tone})` }}
        >
          {badge}
        </span>
        <span className="min-w-[200px] flex-1">{notice}</span>
        {actions}
      </div>

      <div className={`flex min-h-0 flex-1 ${narrow ? "flex-col" : ""}`}>
        {tabs && (
          <nav
            aria-label="Agent Studio"
            className={`flex-none gap-1 bg-headerbar ${
              narrow ? "grid grid-cols-5 border-b p-1" : "flex w-44 flex-col border-r p-2"
            }`}
          >
            {tabs.map((t) => (
              <TabButton key={t.id} tab={t} active={t.id === activeTab} narrow={narrow} onClick={() => onTab(t.id)} />
            ))}
          </nav>
        )}
        <div className="min-h-0 min-w-0 flex-1 overflow-auto">{children(narrow)}</div>
      </div>
    </div>
  );
}
