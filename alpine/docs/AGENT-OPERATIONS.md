# Autonomous development operating procedure

Owner-approved scope: Stage 3 only. Existing delegated authority remains binding. No paid usage, deployment, visibility changes or Stage 4. Public repository: never publish credentials, personal data or real location traces.

## Queue
- #6 SQLite adapter and dependency lock — first.
- #7 atomic migrations — after #6.
- #8 resort repository — after #7.
- #9 session repository — after #7, normally after #8.
- #10 offline integration — after #8 and #9.
- #11 acceptance and security — after #10.

## Dispatch
Use GitHub Issues as the source of truth. Check dependencies are integrated, not merely closed. Only one active implementation agent at a time. Assign the next ready issue to Copilot only after confirming included entitlement and no paid overage. Select stage-3/sqlite-offline as base; if the agent cannot select that base, stop and request configuration rather than target main. Task branches and PRs target the Stage 3 integration branch; draft #5 is the only Stage 3 integration PR to main. No direct main writes. No automatic dispatch workflow or paid API is enabled by this document.

## Quality gates
Review actual diff for scope, security, privacy, license, regression and dependency changes. Use Node 24, npm ci, npm run check, python3 tests/import_resort_test.py, npm run build:web, npm run build:ios, npm run test:web. Require the existing Alpine checks workflow on exact current PR head, every job successful, no conflicts, independent review and recheck SHA before merge. If CI does not run for task PRs targeting the integration branch, fix trigger coverage safely before merging; never bypass. Record evidence and close issue only after verified integration. Keep #5 draft until all tasks and applicable acceptance gates are satisfied. Physical iPhone checks must be reported separately; no signed app claims from bundle export.

## Escalation and handoff
Stop on uncertain costs/quotas, missing permissions, security or privacy findings, major architecture changes, repeated CI failures, or required physical testing. Record blocker and next action in the issue, never include secrets. Do not retry indefinitely. After each accepted task, identify next ready issue; dispatch only through a supported, authorized mechanism. No agent self-approval or automatic release. Owners approve later stages and publishing. ChatGPT is optional for architecture and exceptions; GitHub is the durable record.
