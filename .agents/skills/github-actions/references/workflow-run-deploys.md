# workflow_run Deploys

Read when a job runs on `workflow_run` and checks out the tested commit or holds secrets. The one-line rule is in `SKILL.md`; this page is its reasoning.

A job that checks out `workflow_run.head_sha` and holds secrets is the "pwn request" shape Scorecard's Dangerous-Workflow check reports (alert 38). It is safe only while the triggering workflow runs nothing from a fork, which nothing in the file says, so the job's `if` states it: `workflow_run.event == 'push'` and `workflow_run.head_repository.full_name == github.repository`. The checkout of the tested commit stays, since the branch's tip may have moved on, and the alert stays open on that pattern until it is dismissed as a false positive with this reason (`openspec/specs/architecture/monorepo-tooling/design.md`, "CI job shape").
