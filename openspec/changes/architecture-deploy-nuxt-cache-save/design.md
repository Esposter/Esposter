# Design

## The decision

The guard and the deploy disagree about what a save's condition is.

| Option                                                                                                                                                                                                                                                                                                                             | Verdict                                                                                                                               |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| **A. Deploy saves are exempt from the branch condition.** The guard requires a `Deploy.yaml` save to be keyed by `CLOUDFLARE_ENV` and to sit in the deploy job, whose `workflow_run` gate already limits it to a deployed branch. The save keeps the default `success()`, and the guard does not check for the CI condition there. | **Recommended.** The per-environment key is what keeps a save from reaching another environment, and the restore reads only that key. |
| B. Keep the condition and change it to `github.event.workflow_run.head_branch == 'ai/queue'`.                                                                                                                                                                                                                                      | Rejected: it saves for dev only, so prod never keeps its previous release, and the guard would need a literal change to accept it.    |
| C. Keep the condition literally and make it true, for example by comparing `github.ref_name` to the default branch in a step output.                                                                                                                                                                                               | Rejected: it passes the guard by string shape, while the condition still does not say which environment was deployed.                 |

Option A is the one that fixes the bug without a branch test that means something other than it says. It loosens the guard for one file, so the guard names that file and its reason, and a save added anywhere else still needs the CI condition.

## Key files

| File                                              | Role                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `.github/workflows/Deploy.yaml`                   | the save step at the end of the web Worker's deploy, whose `if` is the bug                |
| `scripts/src/workspace/ci/ciCaches.test.ts`       | the guard that requires the CI condition on every save                                    |
| `openspec/specs/architecture/ci-caches/design.md` | the owner of the guard's rule, which its "What the regression test checks" section states |
