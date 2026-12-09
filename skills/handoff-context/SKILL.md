---
name: handoff-context
description: Prepare a cited Jira handoff when work changes owner, someone goes on leave, or an issue feels stuck. Scores readiness, surfaces decisions from comments, stale blockers, and lightest-load relay candidates.
allowed-tools: get-handoff-pack find-stale-blockers rank-relay-candidates
---
# Handoff context

1. Call `get-handoff-pack` with the issue key. Report the score and verdict first,
   then each deduction with its evidence. Never soften a NOT_READY verdict.
2. Quote decisions exactly as returned, with author and date. Do not invent
   decisions that are not in the tool output.
3. If open blockers exist, call `find-stale-blockers` for the project and name
   the stalest blocker and its owner.
4. If the user asks who should take over, call `rank-relay-candidates` and
   present load numbers. Recommend, never reassign — assignment is a human call.
5. End with the tool's next actions, in order.
