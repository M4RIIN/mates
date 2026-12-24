export const backofficeStyles = `
:root { --paper: #F1F0EB; --raised: #FAFAF7; --ink: #0A0A0A; --soft: #55554F; --faint: #8A8A82; --line: #CFCDC4; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 16px; line-height: 1.45; }
a { color: var(--ink); }
.bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; border-bottom: 2px solid var(--ink); }
.brand { font: 700 13px/1 ui-monospace, Menlo, monospace; letter-spacing: .12em; text-transform: uppercase; text-decoration: none; }
main { max-width: 960px; margin: 0 auto; padding: 32px 20px 72px; display: grid; gap: 32px; }
h1 { margin: 0; font-size: clamp(34px, 7vw, 56px); line-height: 1; font-weight: 800; letter-spacing: -.045em; }
h2 { margin: 0 0 4px; font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
p { margin: 0; }
.label { font: 600 12px/1.3 ui-monospace, Menlo, monospace; letter-spacing: .08em; text-transform: uppercase; color: var(--soft); }
.lead { font-size: 18px; color: var(--soft); max-width: 56ch; }
.grid { display: grid; gap: 24px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); align-items: start; }
.card { background: var(--raised); border: 2px solid var(--ink); border-radius: 4px; padding: 20px; box-shadow: 4px 4px 0 var(--ink); display: grid; gap: 16px; }
form { display: grid; gap: 14px; }
.field { display: grid; gap: 6px; }
.field label { font-weight: 600; }
.hint { font-size: 13px; color: var(--soft); }
input, textarea { width: 100%; font-family: inherit; min-height: 48px; padding: 12px 14px; font: inherit; color: var(--ink); background: var(--raised); border: 2px solid var(--ink); border-radius: 4px; }
textarea { min-height: 96px; resize: vertical; }
.times { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
button, .button { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 22px; font-family: inherit; font-size: 16px; font-weight: 600; line-height: 1; color: var(--paper); background: var(--ink); border: 2px solid var(--ink); border-radius: 4px; cursor: pointer; text-decoration: none; }
button:hover, .button:hover { background: var(--soft); border-color: var(--soft); }
button.outline, .button.outline { color: var(--ink); background: transparent; }
button.outline:hover, .button.outline:hover { background: var(--line); border-color: var(--ink); }
button.small { min-height: 40px; padding: 0 16px; font-size: 14px; }
:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
.error { border-left: 6px solid var(--ink); padding: 4px 0 4px 12px; font-weight: 600; }
.success { border-left: 6px solid var(--ink); padding: 4px 0 4px 12px; background: var(--line); }
.row { display: grid; grid-template-columns: auto 1fr auto; gap: 16px; align-items: center; padding: 14px 0; border-top: 1px solid var(--line); }
.row:first-child { border-top: 2px solid var(--ink); }
.photo { width: 64px; height: 64px; object-fit: cover; border: 2px solid var(--ink); border-radius: 4px; background: var(--line); }
.initial { width: 64px; height: 64px; display: grid; place-items: center; font-size: 28px; font-weight: 800; color: var(--paper); background: var(--ink); border-radius: 4px; }
.meta { display: grid; gap: 2px; min-width: 0; }
.meta strong { overflow-wrap: anywhere; }
.muted { color: var(--soft); font-size: 14px; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; }
.row.identity { border-top: 0; padding-top: 0; }
.identity h1 { font-size: 32px; }
.row.past { opacity: .55; }
.tag { display: inline-block; padding: 2px 8px; font: 600 11px/1.4 ui-monospace, Menlo, monospace; letter-spacing: .06em; text-transform: uppercase; color: var(--paper); background: var(--ink); border-radius: 4px; }
.empty { padding: 18px 0; color: var(--soft); border-top: 2px solid var(--ink); }
@media (max-width: 560px) { .row { grid-template-columns: auto 1fr; } .row .actions { grid-column: 1 / -1; } .times { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: no-preference) { button, .button { transition: background-color 120ms ease-out; } }
`;
