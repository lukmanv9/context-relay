import { test } from "node:test";
import assert from "node:assert/strict";
import { analyzeHandoff, formatPack, staleBlockers, rankCandidates, adfToText } from "../src/core/relay.js";

const NOW = new Date("2026-12-10T00:00:00Z");
const adf = text => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
const goodIssue = { key: "PROJ-1", fields: {
  summary: "Ship onboarding", status: { name: "In Progress" },
  assignee: { displayName: "Ana" }, duedate: "2026-12-20", updated: "2026-12-09T00:00:00Z",
  labels: ["onboarding"], issuelinks: [],
  description: adf("x".repeat(120)),
}};
const comments = [{ author: { displayName: "Ana" }, created: "2026-12-08T00:00:00Z",
  body: adf("We decided to launch behind a flag. Waiting on legal review for the copy.") }];

test("ready issue scores high and cites decisions", () => {
  const p = analyzeHandoff(goodIssue, comments, NOW);
  assert.equal(p.verdict, "READY"); assert.ok(p.score >= 80);
  assert.equal(p.decisions.length, 1); assert.match(formatPack(p), /launch behind a flag/);
});
test("thin unassigned stale issue is NOT_READY with cited deductions", () => {
  const bad = { key: "PROJ-2", fields: { summary: "Mystery", status: { name: "To Do" },
    assignee: null, duedate: null, updated: "2026-11-01T00:00:00Z", labels: [], issuelinks: [],
    description: adf("fix it") } };
  const p = analyzeHandoff(bad, [], NOW);
  assert.equal(p.verdict, "NOT_READY"); assert.ok(p.deductions.length >= 5);
  assert.ok(p.deductions.every(d => d.evidence.length > 0));
});
test("open blockers deduct, done blockers do not", () => {
  const mk = status => ({ ...goodIssue, fields: { ...goodIssue.fields,
    issuelinks: [{ type: { name: "Blocks" }, inwardIssue: { key: "PROJ-9", fields: { status: { name: status } } } }] } });
  assert.ok(analyzeHandoff(mk("In Progress"), comments, NOW).score <
            analyzeHandoff(mk("Done"), comments, NOW).score);
});
test("staleBlockers filters and sorts oldest first", () => {
  const mk = (key, updated, blocks) => ({ key, fields: { summary: key, status: { name: "In Progress" },
    assignee: { displayName: "Bo" }, updated,
    issuelinks: blocks ? [{ type: { name: "Blocks" }, outwardIssue: { key: "X-1" } }] : [] } });
  const rows = staleBlockers([mk("A-1","2026-12-01T00:00:00Z",1), mk("A-2","2026-11-01T00:00:00Z",1),
    mk("A-3","2026-11-01T00:00:00Z",0), mk("A-4","2026-12-09T00:00:00Z",1)], 7, NOW);
  assert.deepEqual(rows.map(r => r.key), ["A-2", "A-1"]);
});
test("rankCandidates lightest load first, done excluded", () => {
  const mk = (name, status="To Do", priority="Medium") => ({ fields: {
    assignee: { displayName: name }, status: { name: status }, priority: { name: priority } } });
  const rows = rankCandidates([mk("Ana"), mk("Ana","To Do","High"), mk("Bo"), mk("Bo","Done"), mk("Cy","Done")]);
  assert.deepEqual(rows.map(r => r.name), ["Bo", "Ana"]);
});
test("adfToText flattens nested ADF", () => {
  assert.equal(adfToText(adf("hello world")), "hello world");
});
