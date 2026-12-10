# Terms of Use — Context Relay

Last updated: 10 December 2026

Context Relay is an Atlassian Forge app for Jira that builds read-only
handoff packs for issues: a readiness score with cited deductions,
decisions found in comments, open blockers, and next actions.

## Use of the app

- The app only reads Jira data, using the single scope `read:jira-work`,
  and only what the invoking user can already see. It never writes, edits,
  comments on, transitions, or reassigns any issue.
- You are responsible for how you use the information the app shows.
  Scores and extracted decisions are aids, not guarantees: decision
  extraction is keyword-based and can miss implicit decisions, and the
  readiness score reflects only the fields it cites. Always check the
  underlying issue before acting on a handoff.
- Do not use the app to access data you are not authorized to view, or in
  any way that violates Atlassian's terms or applicable law.

## Availability and liability

- The app is provided "as is", without warranties of any kind. It may
  change or be discontinued at any time.
- To the extent permitted by law, the author is not liable for any loss or
  damage arising from use of, or inability to use, the app.

## Privacy

See [PRIVACY.md](PRIVACY.md). In short: the app stores no personal data on
any server of its own and shares nothing with third parties.

## Contact

Questions about these terms: lukmanv9@gmail.com
