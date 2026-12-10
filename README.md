# Context Relay — Jira handoff packs with receipts

**Codegeist 2026 (Atlassian) entry · Apps for Software Teams · Bonus: Best app with Atlassian MCP + Best Agents (rovo:skill)**

When work changes owner — leave, rotation, escalation — the new owner inherits
an issue, not the context. Context Relay builds the missing pack:

- **Handoff readiness score (0–100)** where every deduction cites the exact
  Jira field behind it. No vibes, no invented data.
- **Decisions already made**, extracted from comments with author and date,
  so the new owner does not re-litigate settled calls.
- **Open blockers and stale signals** that will stall the relay.
- **Next three actions**, in order.
- **Stale-blocker scan** for a whole project: what is silently stalling
  other people's work, oldest first.
- **Relay-candidate ranking** by current open load. It recommends; it never
  reassigns. Assignment stays a human decision.

## Surfaces (one Forge app, three doors)

| Surface | Module | What it does |
|---|---|---|
| Jira issue panel | `jira:issueContext` (UI Kit) | Score, deductions, decisions, next actions on the issue itself |
| MCP tools | `rovo:mcp` | `get-handoff-pack`, `find-stale-blockers`, `rank-relay-candidates` for Rovo Studio and third-party MCP clients |
| Agent skill | `rovo:skill` | `handoff-context` procedure any Rovo agent can invoke |

All actions are read-only (`actionVerb: GET`) and run `asUser()`, so they can
only read what the invoking user can already see. Scope: `read:jira-work` only.

## Run it

Prerequisites: Node 22.23.4+ (or 24), Forge CLI, free Atlassian dev site
(90-day Codegeist site from the Devpost resources page works).

```bash
npm install -g @forge/cli@latest
forge login
forge create --template blank   # registers the app, writes app.id into manifest.yml
# copy this repo's files over the created app, keeping the generated app.id
npm install
forge deploy
forge install                  # choose Jira, confirm read:jira-work, enter site URL
```

Then open any Jira issue: the **Context Relay** panel shows the pack. In Rovo
Studio, add the three Context Relay tools to an agent and ask
*"Prepare a handoff for PROJ-123"*.

Judges: use the installation link in the Devpost submission (production
deploy + sharing link), install on your Jira site, open any issue with
comments and links. No seed data or API keys required.

## Test the core without Atlassian

The scoring engine is pure JavaScript with zero dependencies:

```bash
npm test   # 6 tests: ready/not-ready verdicts, cited deductions, blockers, stale scan, load ranking, ADF parsing
```

## How it works

`src/core/relay.js` — deterministic engine: ADF comment parsing, decision/risk
sentence extraction, readiness deductions (owner, description depth, open
blockers, due date, staleness, comment trail, labels), stale-blocker filter,
load ranking. `src/index.js` — Forge resolver + MCP action handlers calling
Jira REST v3 `asUser()`. `src/frontend/index.jsx` — UI Kit panel.

## Honest limits

- Decision extraction is keyword-based (decided/agreed/approved…), not an LLM;
  it quotes sentences verbatim and can miss implicit decisions.
- Load ranking counts open issues in one project, not story points or calendars.
- Not yet deployed to a live site at submission-draft time; deploy + install
  link are the remaining steps (see docs/submission-draft.md).

MIT licensed. Built for Codegeist 2026.
