# Full suite

Every test file runs once a night and on demand, so what a push's [selection](../affected-tests/design.md) cannot see is found within a day and handed to a session.

## How it works

```mermaid
flowchart TD
  NIGHT["nightly schedule or dispatch"] --> EVERY["every file, no --changed"]
  EVERY --> MERGE["Merge Coverage: whole report,<br/>wake check gap gate, timings"]
  MERGE -->|green| OK["resume row reads ok"]
  MERGE -->|red| ROW["pnpm ai:resume row"]
  ROW --> FIX["a session fixes it on ai/queue"]
  FIX --> DISPATCH["gh workflow run CI.yaml --ref ai/queue"]
  DISPATCH --> NIGHT
```

**The same workflow, without the flag.** `CI.yaml` takes a `schedule` and a `workflow_dispatch` beside its push trigger. On both, `Select Tests` looks for no base, so the shards run every file, and the `Bench` job runs, which no push does, and the `browser` matrix lists every browser suite of every package, which no push does either. A schedule runs on the default branch, `ai/queue`, and is due before the release workflow. Deploy takes only a `push` run, so a nightly run never deploys. The concurrency key holds the event name, so a nightly run neither waits behind nor replaces a push's run on the same branch.

**A red run is a row of the resume report.** The row reads the newest scheduled or dispatched run on `ai/queue`. When it failed, the row names the run and the command that reads its failures; when it is green, cancelled or still running, the row is `ok`. The session fixes the break on `ai/queue`, dispatches the run again, and the row clears once the newest such run is green. A red that a second run reproduces is real; one it does not is a flake. The row is a reminder and never a gate on a push, so nothing can hold forever.

### What assumes a whole run

- **The wake check's gap gate** needs the records of every suite, since a procedure only an unselected suite calls is not a gap. It runs only when the base is empty: on the nightly, on a dispatch, and on a push with no tested ancestor.
- **The timings record** is merged from the shards' durations, which on a push hold the selected files only. A push's merge lists the restored record first, so the files it did not run keep their last duration. A whole run starts from the shards alone, which drops a deleted file's entry.

## Decisions

- **A second workflow for the full run.** Rejected: the same jobs without one flag, so the flag and the conditions are the whole difference.
- **An issue per red nightly run.** Rejected: a second state to close, where the next session already reads the run list when it resumes.
- **The row scraping failing test names from the job logs.** Rejected: log parsing to keep, for what one `gh run view --log-failed` shows.
- **Re-running the known-red files on every push.** Rejected: it makes a deploy wait on a fix, and the tested-ancestor base already keeps a red run's files in the next selection.

## Notes

- `pnpm release:gate` still tests the packages on `main` before every version. It does not run the app's tests, which are the nightly's.
- GitHub can start a scheduled run hours late, so the nightly's time is its earliest, and nothing waits on its order with the release.

## Key files

| File                                                | Role                                                                                                                      |
| :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| `.github/workflows/CI.yaml`                         | The schedule and dispatch triggers, the `Bench` job, the `browser` matrix, the gap gate's condition and the timings merge |
| `scripts/src/services/resume/readFullSuiteItems.ts` | Reads the newest scheduled and dispatched runs                                                                            |
| `scripts/src/services/resume/getFullSuiteItems.ts`  | Turns the newest of them into the row                                                                                     |
| `apps/web/server/trpc/liveTopicWakeCheckGlobal.ts`  | The wake check's run-level half, which reads a `--changed` run as partial                                                 |

## Sources

- [Vize's CI](https://github.com/ubugeeei/vize/tree/main/.github/workflows): affected runs on a change, and the whole suite on a daily schedule and on dispatch.
