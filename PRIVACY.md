# Privacy Policy — Context Relay

Last updated: 10 December 2026

Context Relay is an Atlassian Forge app for Jira. It builds a handoff pack
for an issue: a readiness score with cited deductions, decisions found in
comments, open blockers, and next actions.

## What the app reads

- The app requests a single scope: `read:jira-work`.
- It reads Jira issues and their comments (fields such as summary,
  description, status, assignee, labels, due date, links, and comment text
  with author and date) through the Jira REST API.
- All reads run as the invoking user (`asUser()`), so the app can only see
  what that user can already see in Jira. It cannot read anything the user
  has no permission to view.

## What the app does not do

- It never writes, edits, comments on, transitions, or reassigns any issue.
  Every action is read-only.
- It does not store personal data on any server of its own. There is no
  separate backend or database; processing happens inside Atlassian Forge
  when the panel or a tool is invoked, and the result is shown to the user.
- It does not sell, share, or send your data to third parties, and it does
  not use analytics or advertising trackers.

## Data retention and deletion

Because the app keeps no copy of your Jira data, there is nothing for us to
retain or delete. Uninstalling the app from your Atlassian site ends all
access immediately.

## Contact

Questions about this policy: lukmanv9@gmail.com
