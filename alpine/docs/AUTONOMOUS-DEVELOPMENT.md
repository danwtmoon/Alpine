# Stage 2.5 — delegated engineering
Approved by product owners Dan and Anthony, 2026-12-31.

Stages 1–3 and infrastructure-only Stage 2.5 are authorized. Stage 4 and later remain blocked pending explicit approval. No additional expenditure, paid services, plan upgrades, public releases, privacy changes, credentials or project identity changes without owner approval.

Routine in-scope fixes, tests, documentation and implementation may proceed without repeated owner approval. Use separate branches and PRs. Review actual diffs and require the existing Alpine Stage 2 checks workflow to succeed on the exact current PR head, with every job successful and no merge conflicts. Never merge unknown, unrelated or unreviewed changes. Recheck head SHA at merge. Do not bypass checks or push directly to main. Record decisions and actual test evidence in PRs. Close completed issues after verifying merge.

Only explicitly authorized preview releases may be published; the current Stage 2.5 work is not a release. Keep existing manual preview workflow and shared Expo identity intact until a safe quota-aware release mechanism is verified. No automated paid usage or extra CI runs solely for monitoring. Do not weaken permissions or expose secrets. Preserve the owner-approved public repository visibility; do not change visibility.

Scheduled engineering checks may inspect GitHub, diagnose failures, make bounded in-scope fixes on branches and merge reviewed eligible PRs after CI. Escalate permissions, uncertain costs, security/privacy changes, major architecture or product choices, repeated failures and physical-device validation. No unattended expansion of scope. Report meaningful progress and blockers, not repeated unchanged status. GitHub is the durable backlog and audit trail.
