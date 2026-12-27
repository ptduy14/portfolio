import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  API_URL,
  askAssistant,
  checkHealth,
  sendFeedback,
} from "../../services/chatbotService";
import handleBotAction from "../../utils/function-calling";
import { useTerminal } from "../TerminalProvider";
import { useDesktop } from "../DesktopProvider";
import { useAuth } from "../AuthProvider";
import { PROJECTS } from "./projects-data";
import { SKILLS, DOMAINS } from "./skills-data";
import { EXPERIENCE } from "./experience-data";

const BANNER = `+--------------------------------------------+
|   ___  _   ___   __                        |
|  |   \\| | | \\ \\ / /   duy@portfolio        |
|  | |) | |_| |\\ V /    Ask-Me - RAG v2.0    |
|  |___/ \\___/  |_|                          |
+--------------------------------------------+`;

const HELP = `Available commands
  help          show this help
  whoami        who is duy
  about         short bio
  skills        tech stack summary
  projects      list projects (with stars)
  experience    work history summary
  contact       contact channels
  socials       social links
  cv            download my CV
  neofetch      system info
  status        check the AI agent connection
  open <app>    open an app (bio · skills · projects · experience · studio · contact · settings)
  clear         clear the screen
  exit          close this window

Or just type a question — it goes to my RAG agent.
↑/↓ browse history  ·  Tab to complete`;

const NEOFETCH = `   ╭──────────╮     duy@portfolio
   │  d  u  y │     ─────────────────────────────
   │  ◍ ◍ ◍ ◍ │     OS:      Portfolio OS 1.0 (GNOME × macOS)
   │  ◍ ◍ ◍ ◍ │     Host:    github.com/ptduy14
   ╰──────────╯     Shell:   ask-me v2.0 (RAG agent)
                    Stack:   React · Next · NestJS · Solidity
                    Focus:   Web · SaaS · AI
                    Uptime:  always learning ☕`;

const WHOAMI =
  "Phan Tan Duy — Software Engineer · full-stack web developer. Self-taught, HCM City.";
const ABOUT =
  "I build dynamic UIs (React/Next/Tailwind) and back-ends (NestJS/Laravel), with hands-on blockchain (Solidity/Ethers.js). Increasingly into SaaS platforms and AI.";
const SOCIALS = `GitHub    github.com/ptduy14
LinkedIn  linkedin.com/in/tan-duy-phan-6087a1311
Email     phantanduy14@gmail.com`;
const CONTACT = `Email     phantanduy14@gmail.com
GitHub    github.com/ptduy14
Location  HCM City, Vietnam  ·  Open to connect`;

const skillsSummary = () =>
  DOMAINS.map(
    (d) =>
      `${d}: ${SKILLS.filter((s) => s.domain === d)
        .map((s) => s.name)
        .join(", ")}`,
  ).join("\n");

const projectsSummary = () =>
  PROJECTS.map((p) => `★${String(p.stars).padEnd(2)} ${p.title}`).join("\n");

const fmtMonth = (v) => {
  if (v === "present") return "present";
  const [y, m] = v.split("-");
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m - 1]} ${y}`;
};
const experienceSummary = () =>
  EXPERIENCE.map(
    (e) =>
      `${e.role} · ${e.company}\n  ${fmtMonth(e.start)} – ${fmtMonth(e.end)} · ${e.location}`,
  ).join("\n");

const OPEN_ALIASES = {
  bio: "bio",
  skills: "skills",
  projects: "projects",
  experience: "experience",
  contact: "contact",
  settings: "settings",
  terminal: "askme",
  askme: "askme",
  studio: "studio",
};

const COMMANDS = [
  "help",
  "whoami",
  "about",
  "skills",
  "projects",
  "experience",
  "contact",
  "socials",
  "cv",
  "resume",
  "neofetch",
  "status",
  "open",
  "clear",
  "exit",
  "login",
  "logout",
  "sudo",
];

const EMAIL = "phantanduy14@gmail.com";
const CHAT_ERRORS = {
  rate_limited_ip:
    "Easy there — that's a lot of questions in one minute. Try again in a moment.",
  rate_limited_daily: `The agent has reached today's question limit. Come back tomorrow, or email me: ${EMAIL}`,
  timeout: "The agent took too long to answer. Please try again.",
};
const chatErrorText = (err) =>
  CHAT_ERRORS[err?.kind] ||
  `Can't reach the agent right now — feel free to email me directly: ${EMAIL}`;

const STATUS_DOT = {
  checking: "bg-term-yellow",
  online: "bg-term-green",
  offline: "bg-term-red",
};
const STATUS_LABEL = {
  checking: "connecting…",
  online: "online",
  offline: "offline",
};

// Terminal-styled markdown for agent replies.
const MD = {
  p: ({ node, ...props }) => <p className="my-1" {...props} />,
  ul: ({ node, ...props }) => <ul className="my-1 list-disc pl-5" {...props} />,
  ol: ({ node, ...props }) => (
    <ol className="my-1 list-decimal pl-5" {...props} />
  ),
  li: ({ node, ...props }) => <li className="my-0.5" {...props} />,
  strong: ({ node, ...props }) => (
    <strong className="font-semibold text-term-yellow" {...props} />
  ),
  em: ({ node, ...props }) => <em className="text-term-purple" {...props} />,
  code: ({ node, ...props }) => <code className="text-term-green" {...props} />,
  pre: ({ node, ...props }) => (
    <pre className="my-1 overflow-x-auto whitespace-pre" {...props} />
  ),
  h1: ({ node, ...props }) => (
    <p className="my-1 font-semibold text-term-blue" {...props} />
  ),
  h2: ({ node, ...props }) => (
    <p className="my-1 font-semibold text-term-blue" {...props} />
  ),
  h3: ({ node, ...props }) => (
    <p className="my-1 font-semibold text-term-blue" {...props} />
  ),
  a: ({ node, ...props }) => (
    // eslint-disable-next-line jsx-a11y/anchor-has-content
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="text-term-blue underline"
    />
  ),
};

const CHIPS = [
  "What's your tech stack?",
  "Show me your projects",
  "Download your CV",
];

export default function TerminalApp() {
  const {
    log,
    pushEntry,
    updateEntry,
    patchEntry,
    removeEntry,
    clearLog,
    getMemory,
    remember,
    setContactDraft,
    initialized,
    setInitialized,
  } = useTerminal();
  const { openApp, closeApp } = useDesktop();
  const { signedIn, signIn, signOut } = useAuth();

  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("checking");
  const histRef = useRef([]);
  const [histIdx, setHistIdx] = useState(0);

  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  // welcome (once; persists across reopen)
  useEffect(() => {
    if (!initialized) {
      pushEntry("banner", BANNER);
      pushEntry(
        "system",
        "Ask me anything about my experience, skills, or projects.",
      );
      pushEntry("system", "Type `help` for commands, or just ask a question.");
      pushEntry(
        "system",
        "Questions I can't answer yet are saved anonymously so I can improve.",
      );
      setInitialized(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
    let alive = true;
    checkHealth().then((ok) => alive && setStatus(ok ? "online" : "offline"));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  // Shows the answer as it streams: the "thinking" line gives way to the first tool call or token.
  const ask = async (q) => {
    setBusy(true);
    let thinkId = pushEntry("think", "thinking…");
    const clearThink = () => {
      if (thinkId) removeEntry(thinkId);
      thinkId = null;
    };
    let agentId = null;
    let text = "";
    let usedTool = false;
    let feedbackId = null;
    const history = getMemory();
    const context = history.filter((m) => m.role === "user").at(-1)?.content;
    try {
      await askAssistant(q, {
        history,
        onTool: (name) => {
          usedTool = true;
          clearThink();
          pushEntry("tool", `⏺ ${name}()  ✓`);
          handleBotAction(name);
        },
        onToken: (chunk) => {
          clearThink();
          text += chunk;
          if (agentId) updateEntry(agentId, text);
          else agentId = pushEntry("agent", text);
        },
        onDone: (answerId) => {
          clearThink();
          if (!text) pushEntry("agent", "I'm not sure how to answer that.");
          else {
            remember(q, text);
            if (answerId && !usedTool)
              feedbackId = pushEntry("feedback", "", {
                turn: { id: answerId, question: q, answer: text, context },
              });
          }
          setStatus("online");
          setBusy(false);
        },
        onSaved: () => feedbackId && patchEntry(feedbackId, { saved: true }),
      });
    } catch (err) {
      clearThink();
      pushEntry(text ? "system" : "agent", chatErrorText(err));
      if (err?.kind === "network" || err?.kind === "server")
        setStatus("offline");
      setBusy(false);
    }
  };

  const rate = async (entry, rating) => {
    if (entry.rating === rating) return;
    patchEntry(entry.id, { rating, failed: false });
    const ok = await sendFeedback({ ...entry.turn, rating });
    if (!ok) patchEntry(entry.id, { rating: entry.rating, failed: true });
  };

  const askDuy = (question) => {
    setContactDraft(
      `Hi Duy, I asked your portfolio agent: "${question}"\nIt doesn't have the answer yet. Could you tell me?`,
    );
    openApp("contact");
  };

  const showStatus = async () => {
    setStatus("checking");
    const ok = await checkHealth();
    setStatus(ok ? "online" : "offline");
    pushEntry(
      "output",
      `agent     ${ok ? "online" : "offline"}
endpoint  ${API_URL}
runtime   Cloudflare Workers · Workers AI
limits    5 questions / minute per visitor`,
    );
  };

  const login = async () => {
    if (signedIn) return pushEntry("output", "Already signed in. Type `open studio`.");
    pushEntry("system", "Owner sign-in. Opening GitHub…");
    try {
      await signIn();
    } catch {
      pushEntry("output", "login: sign-in could not start in this browser.");
    }
  };

  const handleCommand = (cmd, full) => {
    switch (cmd) {
      case "help":
        return pushEntry("output", HELP);
      case "whoami":
        return pushEntry("output", WHOAMI);
      case "about":
        return pushEntry("output", ABOUT);
      case "skills":
        return pushEntry("output", skillsSummary());
      case "projects":
        return pushEntry("output", projectsSummary());
      case "experience":
        return pushEntry("output", experienceSummary());
      case "contact":
        return pushEntry("output", CONTACT);
      case "socials":
        return pushEntry("output", SOCIALS);
      case "neofetch":
        return pushEntry("output", NEOFETCH);
      case "status":
        return showStatus();
      case "cv":
      case "resume":
        pushEntry("tool", "⏺ download_cv()  ✓");
        handleBotAction("download_cv");
        return;
      case "open": {
        const arg = full.split(/\s+/)[1]?.toLowerCase();
        const id = arg && OPEN_ALIASES[arg];
        if (id) {
          openApp(id);
          return pushEntry("system", `Opening ${arg}…`);
        }
        return pushEntry(
          "output",
          `open: unknown app "${arg || ""}". Try: bio · skills · projects · experience · studio · contact · settings`,
        );
      }
      case "login":
        return login();
      case "logout":
        if (!signedIn) return pushEntry("output", "Not signed in.");
        signOut();
        return pushEntry("system", "Signed out.");
      case "exit":
        return closeApp("askme");
      case "clear":
        return clearLog();
      case "sudo":
        if (/hire[- ]?me/.test(full)) {
          pushEntry("system", "Excellent choice. Opening Contact… 😎");
          return openApp("contact");
        }
        return pushEntry(
          "output",
          "duy is not in the sudoers file. This incident will be reported. 😏",
        );
      default:
        return;
    }
  };

  const run = (raw) => {
    const text = raw.trim();
    if (!text || busy) return;
    histRef.current.push(text);
    setHistIdx(histRef.current.length);
    pushEntry("user", text);
    const cmd = text.split(/\s+/)[0].toLowerCase();
    if (COMMANDS.includes(cmd)) handleCommand(cmd, text);
    else ask(text);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      run(value);
      setValue("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = histRef.current;
      if (h.length) {
        const i = Math.max(0, histIdx - 1);
        setHistIdx(i);
        setValue(h[i] || "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const h = histRef.current;
      const i = Math.min(h.length, histIdx + 1);
      setHistIdx(i);
      setValue(h[i] || "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMANDS.find((c) =>
        c.startsWith(value.trim().toLowerCase()),
      );
      if (match && value.trim()) setValue(match + " ");
    }
  };

  const hasChatted = log.some((e) => e.kind === "user");

  const renderEntry = (e) => {
    switch (e.kind) {
      case "banner":
        return (
          <div key={e.id} className="whitespace-pre text-term-purple">
            {e.text}
          </div>
        );
      case "system":
        return (
          <div key={e.id} className="whitespace-pre-wrap text-text-dim">
            {e.text}
          </div>
        );
      case "output":
        return (
          <div key={e.id} className="my-1 whitespace-pre-wrap text-term-fg">
            {e.text}
          </div>
        );
      case "user":
        return (
          <div key={e.id} className="mt-1">
            <span className="text-term-green">duy@portfolio</span>
            <span className="text-text-dim">:</span>
            <span className="text-term-blue">~</span>
            <span className="text-text-dim">$ </span>
            {e.text}
          </div>
        );
      case "tool":
        return (
          <div key={e.id} className="text-term-purple">
            {e.text}
          </div>
        );
      case "feedback":
        return (
          // Keeps a tap here from focusing the input, which opens the keyboard on phones.
          <div
            key={e.id}
            onClick={(ev) => ev.stopPropagation()}
            className="mb-1 text-xs text-text-dim"
          >
            <div className="flex flex-wrap items-center gap-x-2">
              <span>{e.rating ? "thanks, saved with this answer" : "helpful?"}</span>
              {[
                ["up", "👍", "Helpful: save this question and answer"],
                ["down", "👎", "Not helpful: save this question and answer"],
              ].map(([rating, icon, label]) => (
                <button
                  key={rating}
                  onClick={() => rate(e, rating)}
                  aria-label={label}
                  aria-pressed={e.rating === rating}
                  title={label}
                  className={`rounded px-1.5 py-1 transition-opacity hover:opacity-100 ${
                    e.rating === rating ? "bg-white/10" : "opacity-60"
                  }`}
                >
                  {icon}
                </button>
              ))}
              {e.failed && <span>couldn't save that, try again</span>}
            </div>
            {e.saved && (
              <div>
                I saved this question so I can add the answer.{" "}
                <button
                  onClick={() => askDuy(e.turn.question)}
                  className="text-term-blue underline"
                >
                  Ask me directly
                </button>
              </div>
            )}
          </div>
        );
      case "think":
        return (
          <div key={e.id} className="text-term-yellow">
            <span className="animate-blink">●</span> {e.text}
          </div>
        );
      case "agent":
        return (
          <div key={e.id} className="my-1 break-words text-term-fg">
            <ReactMarkdown components={MD}>{e.text}</ReactMarkdown>
          </div>
        );
      default:
        return null;
    }
  };

  const userMsgs = log.filter((e) => e.kind === "user").length;

  return (
    <div
      className="flex h-full flex-col bg-term-bg font-mono text-[13px] leading-relaxed"
      onClick={() => inputRef.current?.focus()}
    >
      {/* log */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        className="flex-1 overflow-auto px-4 py-3"
      >
        {log.map(renderEntry)}
      </div>

      {/* suggested chips (before first chat) */}
      {!hasChatted && (
        <div className="flex flex-wrap gap-2 px-4 pb-2">
          {CHIPS.map((c) => (
            <button
              key={c}
              onClick={() => run(c)}
              className="rounded-full border border-[color:var(--border-strong)] px-3 py-1 text-xs text-term-blue transition-colors hover:bg-white/5"
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {/* input */}
      <div className="flex items-center gap-2 border-t border-[#2a323d] px-4 py-2.5">
        <span className="flex-none text-term-green">
          duy@portfolio<span className="text-text-dim">:</span>
          <span className="text-term-blue">~</span>
          <span className="text-text-dim">$</span>
        </span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
          spellCheck={false}
          autoComplete="off"
          placeholder={busy ? "" : "ask me anything…"}
          className="flex-1 bg-transparent text-term-fg caret-term-green outline-none placeholder:text-text-dim disabled:opacity-50"
        />
      </div>

      {/* status line */}
      <div className="flex items-center justify-between border-t border-[#2a323d] bg-[#101318] px-4 py-1.5 text-[11px] text-text-dim">
        <span className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${STATUS_DOT[status]}`} />{" "}
          {STATUS_LABEL[status]} · cloudflare workers
        </span>
        <span>rag-agent · {userMsgs} msgs · 1 tool</span>
      </div>
    </div>
  );
}
