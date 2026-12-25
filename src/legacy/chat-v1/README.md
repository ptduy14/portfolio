# Legacy: chat v1

The first "Ask Me" UI: a bubble-style chat window (July 2024 to June 2026). Nothing in the app imports it; it is kept as development history.

- `context/`, `reducer/`: message state (session, bot/user messages, initialised flag)
- `common/`: message bubbles, input, quick-reply buttons, loading states
- `utils/`: empty-string helper

Replaced by the terminal in `src/desktop/apps/TerminalApp.jsx`, with state in `src/desktop/TerminalProvider.jsx`.
The components rely on old Tailwind colors (`primary-color`, `text-color`...) whose CSS variables were removed, so they would need restyling to run again.
