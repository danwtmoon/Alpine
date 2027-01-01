# Autonomous development operating procedure

Owner-approved scope: Stage 3 only. Existing delegated authority remains binding. No paid usage, deployment, visibility changes or Stage 4. Public repository: never publish credentials, personal data or real location traces.

## Queue
- #6 SQLite adapter and dependency lock — integrated in PR #12.
- #7 atomic migrations — after #6.
- #8 resort repository — after #7.
- #9 session repository — after #7, normally after #8.
- #10 offline integration — after #8 and #9.
- #11 acceptance and security — after #10.

## Dispatch
Use GitHub Issues as the source of truth. Check dependencies are integrated, not merely closed. Work on one issue at a time and advance after its task PR is independently reviewed, exact-head CI succeeds, and the change is integrated. Select `stage-3/sqlite-offline` as base; never target `main` for a task PR. Task branches and PRs target the Stage 3 integration branch; draft #5 is the only Stage 3 integration PR to main. No direct branch writes.

The Stage 3 handoff workflow is read-only: it verifies the integration PR and open task queue, then reports the next candidate. It does not assign Copilot, write issues, or merge. This is a public repository, where Copilot cloud Automations are unavailable. Do not replace the read-only workflow with an assignment or dispatch action unless GitHub provides a supported mechanism with a verifiable included-credit/no-overage gate. Never infer quota availability from a successful workflow run.

## Quality gates
Review actual diff for scope, security, privacy, license, regression and dependency changes. Use Node 24, npm ci, npm run check, python3 tests/import_resort_test.py, npm run build:web, npm run build:ios, npm run test:web. Require the existing Alpine checks workflow on exact current PR head, every job successful, no conflicts, independent review and recheck SHA before merge. If CI does not run for task PRs targeting the integration branch, fix trigger coverage safely before merging; never bypass. Record evidence and close issue only after verified integration. Keep #5 draft until all tasks and applicable acceptance gates are satisfied. No signed app claims from bundle export.

Independent review must be by someone other than the PR author. Use GitHub's protected auto-merge only when repository rules enforce both independent approval and the required checks; otherwise do not enable auto-merge. Do not weaken rules, bypass protection, or treat a green CI result as review approval. A direct merge is allowed only after the same review, exact-head CI, and conflict gates have been independently confirmed.

## Escalation and handoff
Stage 3 issue #11 must verify SQLite open, foreign-key enforcement, and durable data across app restart on a physical iPhone using the intended Expo Go/native setup before Stage 3 release. This is deferred to the acceptance milestone, not waived by task PR merges or bundle exports.

Stop on uncertain costs/quotas, missing permissions, security or privacy findings, major architecture changes, repeated CI failures, or a required physical check at the acceptance milestone. Record blocker and next action in the issue, never include secrets. Do not retry indefinitely. After each accepted task, identify next ready issue; dispatch only through a supported, authorized mechanism. No agent self-approval or automatic release. Owners approve later stages and publishing. ChatGPT is optional for architecture and exceptions; GitHub is the durable record.
