# Draf submission Devpost — Codegeist 2026 (BELUM disubmit)

**Project name:** Context Relay — Jira handoff packs with receipts
**Category:** Apps for Software Teams
**Bonus prizes:** Best app with Atlassian MCP; Best Agents (rovo:skill)

**Tagline:** When work changes owner, the new owner inherits an issue, not the
context. Context Relay builds the missing pack — with receipts.

**What it does**
Context Relay scores how ready a Jira issue is to change hands (0–100), and
every deduction cites the exact field behind it: no owner, thin description,
open blockers, missing/past due date, stale updates, empty comment trail.
It extracts decisions already made from comments (author + date, quoted
verbatim), lists risks, and ends with the next three actions. Project-wide
tools find stale blockers silently stalling other work, and rank relay
candidates by current open load — recommending, never reassigning.

**How we built it**
One Forge app, three surfaces: a UI Kit `jira:issueContext`, a `rovo:mcp`
module exposing three read-only GET tools (`get-handoff-pack`,
`find-stale-blockers`, `rank-relay-candidates`), and a `rovo:skill`
(`handoff-context`) packaging the procedure for any Rovo agent. Handlers call
Jira REST v3 `asUser()` under a single `read:jira-work` scope. The scoring
engine is pure, deterministic JavaScript with 6 passing unit tests — no LLM,
no invented data, no Forge LLM charges.

**Challenges**
Decision extraction without an LLM: keyword sentence mining over ADF comment
bodies, quoted verbatim so a human can verify every claim. Keeping the app
honest: every number in the UI traces to a Jira field.

**Accomplishments**
A complete handoff workflow — panel, MCP tools, agent skill — from one
codebase, testable offline, safe by construction (read-only, asUser).

**What we learned**
Forge's Preview modules (rovo:mcp, rovo:skill) make agent-ready tools a
manifest change, not a second product. Deterministic, cited output beats a
fluent summary when the reader is about to own someone else's work.

**What's next**
Teamwork Graph context (who decided what, across tools), story-point-aware
load ranking, and a Confluence decision log sync.

**Try it / judges**
Installation link: [ISI setelah forge deploy -e production + sharing link]
Repo: [ISI URL repo publik]
Demo video (<5 min, public YouTube): [ISI setelah unggah]
Setup: install on any Jira site, open an issue with comments/links, read the
Context Relay panel; or add the three tools to a Rovo Studio agent and ask
"Prepare a handoff for PROJ-123".
