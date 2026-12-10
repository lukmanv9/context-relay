import api, { route } from "@forge/api";
import { makeResolver } from "@forge/resolver";
import { analyzeHandoff, formatPack, staleBlockers, rankCandidates } from "./core/relay.js";

const FIELDS = "summary,status,assignee,description,issuelinks,duedate,updated,labels,priority";

// The route tag must see the literal path at each call site: interpolating
// a whole pre-built path (route`${path}`) is blocked by the Forge runtime
// as a path-manipulation attempt. Only variable segments/values are
// interpolated; route encodes query values itself, so no encodeURIComponent.
async function jira(routePath) {
  // asUser: the invoking user's own permissions bound everything we read.
  const res = await api.asUser().requestJira(routePath);
  if (!res.ok) throw new Error(`Jira request failed (${res.status})`);
  return res.json();
}

async function handoffPack(issueKey) {
  const issue = await jira(route`/rest/api/3/issue/${issueKey}?fields=${FIELDS}`);
  const c = await jira(route`/rest/api/3/issue/${issueKey}/comment?maxResults=50&orderBy=created`);
  return analyzeHandoff(issue, c.comments || []);
}

async function projectIssues(projectKey) {
  const jql = `project = ${projectKey} AND statusCategory != Done ORDER BY updated ASC`;
  const data = await jira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=100&fields=${FIELDS}`);
  return data.issues || [];
}

export async function getHandoffPackAction(payload) {
  try { return formatPack(await handoffPack(payload.issueKey)); }
  catch (e) { return `Could not build handoff pack for ${payload.issueKey}: ${e.message}`; }
}

export async function findStaleBlockersAction(payload) {
  try {
    const rows = staleBlockers(await projectIssues(payload.projectKey), payload.staleDays ?? 7);
    if (!rows.length) return `No stale blockers in ${payload.projectKey}. Nothing is silently stalling other work.`;
    return rows.map(r => `${r.key} "${r.summary}" — blocks ${r.blocks}, ${r.daysStale}d stale, owner ${r.assignee}, ${r.status}`).join("\n");
  } catch (e) { return `Could not scan ${payload.projectKey}: ${e.message}`; }
}

export async function rankCandidatesAction(payload) {
  try {
    const rows = rankCandidates(await projectIssues(payload.projectKey));
    if (!rows.length) return `No assigned open work found in ${payload.projectKey} to rank.`;
    return rows.map((r, i) => `${i + 1}. ${r.name} — ${r.open} open (${r.highPriority} high priority)`).join("\n")
      + "\nLightest load first. Context Relay never reassigns; a human decides.";
  } catch (e) { return `Could not rank candidates in ${payload.projectKey}: ${e.message}`; }
}

// @forge/resolver v2: default import resolves to the CJS namespace object
// under ESM ("type": "module"), so `new Resolver()` throws
// "namespaceObject is not a constructor". Named makeResolver is the v2 API.
export const handler = makeResolver({
  getHandoff: async ({ context }) => {
    const issueKey = context?.extension?.issue?.key;
    if (!issueKey) return { error: "Open Context Relay from a Jira issue." };
    try { return await handoffPack(issueKey); }
    catch (e) { return { error: e.message }; }
  },
});
