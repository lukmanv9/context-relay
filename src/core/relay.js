// Context Relay core — pure, deterministic, zero dependencies.
// Every score deduction cites the exact field behind it. No invented data.

export function adfToText(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  let out = node.text || "";
  for (const child of node.content || []) out += adfToText(child) + " ";
  return out.replace(/\s+/g, " ").trim();
}

const DECISION_RE = /\b(decided|decision|agreed|we will|going with|approved|final:|conclusion)\b/i;
const RISK_RE = /\b(blocked|waiting on|risk|stuck|cannot|can't|delay|escalat)/i;

export function extractSignals(comments = []) {
  const decisions = [], risks = [];
  for (const c of comments) {
    const text = adfToText(c.body);
    const who = c.author?.displayName || "Unknown";
    const when = (c.created || "").slice(0, 10);
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      const s = sentence.trim();
      if (s.length < 12) continue;
      if (DECISION_RE.test(s)) decisions.push({ text: s, who, when });
      else if (RISK_RE.test(s)) risks.push({ text: s, who, when });
    }
  }
  return { decisions: decisions.slice(-5), risks: risks.slice(-5) };
}

export function daysBetween(a, b) {
  return Math.floor((new Date(b) - new Date(a)) / 86400000);
}

export function analyzeHandoff(issue, comments = [], now = new Date()) {
  const f = issue.fields || {};
  const deductions = [];
  let score = 100;
  const deduct = (points, reason, evidence) => { score -= points; deductions.push({ points, reason, evidence }); };

  if (!f.assignee) deduct(20, "No owner to hand off from", "assignee is empty");
  const desc = adfToText(f.description);
  if (desc.length < 80) deduct(15, "Description too thin for a new owner", `description is ${desc.length} characters`);
  const links = f.issuelinks || [];
  const blockedBy = links.filter(l => l.type?.name === "Blocks" && l.inwardIssue)
    .map(l => ({ key: l.inwardIssue.key, status: l.inwardIssue.fields?.status?.name || "unknown" }));
  const openBlockers = blockedBy.filter(b => !/done|closed|resolved/i.test(b.status));
  if (openBlockers.length) deduct(10 * Math.min(openBlockers.length, 3),
    "Open blockers will stall the new owner", openBlockers.map(b => `${b.key} (${b.status})`).join(", "));
  if (!f.duedate) deduct(10, "No due date to plan the handoff against", "duedate is empty");
  else if (new Date(f.duedate) < now && !/done|closed/i.test(f.status?.name || ""))
    deduct(15, "Already past due date", `duedate ${f.duedate}`);
  const staleDays = f.updated ? daysBetween(f.updated, now) : 0;
  if (staleDays >= 7) deduct(15, "No update in over a week — context may be stale", `updated ${f.updated} (${staleDays}d ago)`);
  if (!comments.length) deduct(10, "No comments — decisions live outside Jira", "0 comments");
  if (!(f.labels || []).length) deduct(5, "No labels to route or find this work", "labels empty");

  const { decisions, risks } = extractSignals(comments);
  const verdict = score >= 80 ? "READY" : score >= 55 ? "READY_WITH_GAPS" : "NOT_READY";
  const nextActions = deductions.slice(0, 3).map(d => `Fix: ${d.reason.toLowerCase()} (${d.evidence}).`);
  if (!nextActions.length) nextActions.push("Hand off now; brief the new owner with the decisions below.");
  return {
    key: issue.key, summary: f.summary || "", status: f.status?.name || "unknown",
    assignee: f.assignee?.displayName || "Unassigned", score: Math.max(score, 0), verdict,
    deductions, openBlockers, decisions, risks, staleDays, nextActions,
    commentCount: comments.length,
  };
}

export function formatPack(p) {
  const lines = [
    `HANDOFF PACK ${p.key}: "${p.summary}"`,
    `Status ${p.status} · Owner ${p.assignee} · Readiness ${p.score}/100 (${p.verdict})`,
  ];
  if (p.deductions.length) {
    lines.push("Why not 100:");
    for (const d of p.deductions) lines.push(`  -${d.points} ${d.reason} — ${d.evidence}`);
  }
  if (p.decisions.length) {
    lines.push("Decisions already made (from comments):");
    for (const d of p.decisions) lines.push(`  • ${d.text} (${d.who}, ${d.when})`);
  }
  if (p.risks.length) {
    lines.push("Risks mentioned:");
    for (const r of p.risks) lines.push(`  • ${r.text} (${r.who}, ${r.when})`);
  }
  lines.push("Next actions:");
  p.nextActions.forEach((a, i) => lines.push(`  ${i + 1}. ${a}`));
  return lines.join("\n");
}

export function staleBlockers(issues = [], staleDays = 7, now = new Date()) {
  return issues
    .map(i => {
      const f = i.fields || {};
      const blocks = (f.issuelinks || []).filter(l => l.type?.name === "Blocks" && l.outwardIssue).length;
      return { key: i.key, summary: f.summary || "", assignee: f.assignee?.displayName || "Unassigned",
        status: f.status?.name || "unknown", blocks, daysStale: f.updated ? daysBetween(f.updated, now) : 0 };
    })
    .filter(x => x.blocks > 0 && x.daysStale >= staleDays && !/done|closed|resolved/i.test(x.status))
    .sort((a, b) => b.daysStale - a.daysStale);
}

export function rankCandidates(issues = []) {
  const load = new Map();
  for (const i of issues) {
    const f = i.fields || {};
    if (/done|closed|resolved/i.test(f.status?.name || "")) continue;
    const name = f.assignee?.displayName;
    if (!name) continue;
    const cur = load.get(name) || { name, open: 0, highPriority: 0 };
    cur.open += 1;
    if (/high|highest/i.test(f.priority?.name || "")) cur.highPriority += 1;
    load.set(name, cur);
  }
  return [...load.values()].sort((a, b) => a.open - b.open || a.highPriority - b.highPriority);
}
