# Review

Working sessions push one permanent branch, `ai/queue`, which is the default branch, and nothing reaches `main` except through a review or a session's sync to main that the owner asked for (`.agents/skills/review-queue/SKILL.md`). The review is a GitHub workflow, `.github/workflows/Review.yaml`, that runs on every push to `ai/queue`. It reads the commits `main` does not yet have, cuts them into windows of a bounded size, reads every batch of every window at once with headless reviewer sessions, and fast-forwards `main` through the windows that were read in full. Every finding it raises then ends in one of three terminal states, and the workflow carries each one there. Nothing waits on a person, and a run's spend is bounded by how many files it reads, with a wall clock on the run and on each session as the backstop.

## The terminal-state rule

Every finding ends in exactly one of three states:

- **fixed:** a commit on `ai/queue` that resolves it;
- **refuted:** the code disproves it, with the reason written down;
- **recorded:** it needs a design decision or a feature, so it is written into the owning area's proposal or roadmap page, where the build loop takes it.

Until a finding reaches one of these, it lives in an open issue labelled `review` (`REVIEW_ISSUE_LABEL`). That issue is durable: it outlives the job that opened it, and a job that crashes leaves it whole for the settle job. Sessions and triage never take a `review` issue, since the review's settle job owns it until it closes.

## Why not CodeRabbit

CodeRabbit's limits are time-based. Its plan allows a set number of reviews an hour, and a repository that sends more than that in a week is cut down to one an hour. Commits arrive faster than that, and a backlog of many commits and thousands of files sits unreviewed.

A review collector would exist only to work around a bot: it would cut windows to the bot's file cap and open a stack of pull requests to `main`, with `develop` behind them. That machinery is most of the code paid for one job, getting a review. The collector reads the queue directly. Native Codex review uses a snapshot of that queue. `main` is the reviewed prefix of `ai/queue`, and a review moves it forward.

## How a run goes

```mermaid
flowchart TD
  T[Push to ai/queue, or a dispatch] --> RC{Steady mode: is the tip's bundle-size record current?}
  RC -->|stale: written and pushed| END[The run ends: the push starts the next run]
  RC -->|current, or unchecked and reported| P[Plan every window owed, each cut by the file cap]
  P --> POOL[One pool of batches<br/>stopped at the run deadline]
  POOL -->|a window's last batch lands| W{Window status}
  W -->|passed, and the passed prefix reaches it| I[Open the window's review issues, each with its findings file]
  W -->|passed, but its end lacks main| WAIT[Its issues wait for the window that holds main]
  I -->|an issue did not open| STOP[The prefix stops for this run]
  I -->|steady mode, and the end holds main and a current record| M[main fast-forwards to the window's end]
  M -->|push rejected: main moved, or a rule refused it| STOP
  W -->|limited, failed or unreached| STOP
  POOL -->|the deadline left windows unreviewed| D[Dispatch the next run once]
  I --> FX[Fix job per issue: fixes what it can, then narrows or closes the issue]
  FX --> S[Settle job<br/>oldest issue first]
  S --> CL[Each finding fixed, refuted or recorded, then the issue closes]
```

1. **Fetch.** The run reads `origin/main` and `origin/ai/queue`. A run by hand resets its checkout to the queue's tip and refuses to start in one holding an edit, an untracked file or an unpushed commit, such as the shared checkout other sessions work in; `pnpm ai:review:fix` refuses the same checkouts.
2. **Diverged main.** If `main` is not an ancestor of `ai/queue`, something else pushed `main`: the nightly release's version commit or a push by hand. `MergeMain.yaml` starts a run on every such push, so none is dispatched by hand. The run merges `origin/main` into `ai/queue`, pushes it, and ends, since that push starts the next run. A conflict fails the run, listing the conflicted paths.
3. **Record.** In steady mode, before any window is planned and before the checkout moves to the queue's tip, the record is compared with the build the workflow made of this checkout's commit, the one it names in `REVIEW_BUILT_COMMIT`. A dist built from another commit is never recorded, so a checkout moved since its build is refused, and the record is reported as unchecked. A current record changes nothing. A stale one is written on that commit and pushed as a plain push. A push that lands ends the run, since it starts the run that reviews the record commit. A push the queue's tip refused leaves the record to the next run, and this run reviews on, without moving `main` to that commit.
4. **Commits owed.** The commits on `main..ai/queue`, first parents only, in order. None means the run ends.
5. **Windows.** Every owed commit is cut into consecutive windows. Each window is the longest run of commits whose changed files, taken together, stay within `REVIEW_WINDOW_FILE_CAP`, and holds at least one commit, even when that commit alone is over the cap. The run plans the earliest `REVIEW_RUN_WINDOW_CAP` of the windows owed, stretched through the first window `main` may move to (step 9), and the rest stay owed for the next run, which it dispatches once when nothing stopped it. A passed window `main` cannot reach is forgotten with its run, so a run that stopped short of one would leave the next run to review the same windows again and `main` would never move: a backlog whose early windows end on neither a record commit nor the tip, and the windows before a merged-back release commit, are both that case.
6. **Batches.** Each window's changed files, after the excluded paths and binary files are dropped, are sorted by path so neighbours land together, then packed in order into batches under a file cap and a changed-line cap.
7. **Reviewers.** One pool holds every batch of every window and runs at most `REVIEW_RUNNER_SESSION_CAP` sessions at once. Each window has one detached worktree at its end, shared by its reviewers and removed after the pool. A reviewer is read-only and answers with a JSON object of findings. A batch that fails is retried once. The first batch runs alone before the pool opens, and once any batch has errored the batches not yet started are unreached: a failure every session shares, such as a credential that no longer works, then costs one batch and its retry instead of the whole pool, and the window it belongs to could not pass anyway.
8. **Window status.** A window passes when every batch answered. It is limited when a batch hit the account's usage limit, failed when a batch still errored, and unreached when the deadline left a batch unstarted or an earlier error stopped the run before it.
9. **The prefix advances as it grows.** Whenever a window settles, the run acts on each window that has just joined the passed prefix, in window order. The prefix is the windows before the first one that did not pass, so a window after a stopped one never reads its base as landed. The run opens the newly passed windows' review issues before it moves `main` past them, so no finding is held only in the run's memory once `main` moves past it. In steady mode `main` moves only to a window's end that holds it and a current record: the queue's tip the run checked, or a record commit the review wrote, since a record commit changes nothing a build reads. A window that ends on any other commit waits for a window that ends on one. Every window's end holds it while `main` is the reviewed prefix, but after a diverged `main` is merged into the queue the windows before the merge commit do not: they are reviewed and wait, unopened, until the window holding the merge passes, which opens every waiting window's issues in order and then fast-forwards `main` to its end, never forced. A window whose issues did not open ends the prefix there for the rest of the run, and the next run reviews it again. A rejected push means `main` moved meanwhile, or a rule refused it: the run stops advancing for the rest of the run, the issues it opened stay open, and the next run, which reviews those windows again, may raise their findings again.
10. **Fix and settle.** Each issue's findings file goes to a fix job, and the settle job runs after every fix. Both are described below.

Because the prefix advances as the pool runs, a timeout or a crash loses only the windows still in flight. Everything `main` has moved past has its issues open, and the windows waiting on a diverged `main` are reviewed again by the next run. A batch's error is printed to the job's log as well as its summary, since GitHub's API reads a job's log but not its summary.

### Review issues

Each newly passed window that has findings opens its review issues. A window's findings are split into chunks of at most `REVIEW_ISSUE_FINDING_CAP`, so each issue's body stays far under GitHub's body limit, and a window with more is split into parts. Each issue is titled with its range and its finding count, and its body holds one line saying the review owes these findings until the settle job closes it, the run's ID on a `Run:` line, the range, and each finding on one line with its trigger beneath it. A line break in a finding's text collapses to a space, so it cannot open a line the settle job reads as a finding of its own.

The `Run:` line is what lets the settle job tell an issue a fixer may still be on from one nobody is working on. An issue with no `Run:` line, such as one a person opened, is never held back.

### The bundle-size record

The review is the only writer of `bundle-sizes.md`. A record commit is one file on `ai/queue`, built on the tip it sits on and committed under the review's identity with a `chore(bundle-sizes):` subject. Its body lists every row that moved, largest first, with its bytes before and after. A growth of a KiB or more is marked `(read)`, and so is every row added or removed, since those are the moves a reader checks first. The same lines go to the run's summary. The subject says whether the record only changed sizes (`the record follows the build`) or also added or removed a row (`rows added or removed, read the body`).

A session never writes the record. A landing that moves a bundle leaves the record stale until a run's record step lands it, which is the first run whose build is not overtaken by another landing. Under a steady stream of landings that run may not come soon, so `main` waits while reviews go on. `main` moves only to a current record: the record commit, or the tip the run checked, is the only end that holds one, and a window ending on anything else waits for a window that ends on one.

### The fix job

Each issue gets one fix job, in a matrix over the issue numbers the run opened, up to `REVIEW_FIX_MATRIX_CAP`. GitHub limits a matrix to that many jobs. Issues past the cap are not lost: they stay open, and the settle job takes them.

The fixer runs once over the issue's findings at the tip of `ai/queue`. Its commits land on `ai/queue` by pull and push, and a fix whose commit does not land is deferred again. A pull whose rebase stops on a conflict is aborted, so the checkout leaves the landing as it entered it: a rebase left in progress would refuse every later pull, the settle job's next settlers included. Then it updates its issue:

- when every finding is fixed or refuted, it comments each finding's outcome and reason, and closes the issue;
- otherwise it comments the fixed and refuted findings, and rewrites the body to the findings still open, each with a `Why deferred:` line holding the fixer's reason.

A fix job that crashes leaves its issue open and whole, which is correct: the settle job takes it. The fixer never opens an issue.

A fixer's or a settler's commit lands on `ai/queue` with nothing else to stop a red, so before committing each session runs the checks `REVIEW_SESSION_CHECKS` names, and a fix they refuse is not made. The reasons for those checks are beside the constant.

Those checks include the app's typecheck, which grows to 14 GB of a runner's 16, so every job of the review gives the runner a 32 GB swap file before the install and the checks run (`.github/actions/add-swap`, which `.github/actions/prepare-review-queue` runs for each job), and a session runs its checks one at a time. Without the swap the runner was shut down mid-check, and the settle job, which starts on the oldest issue, never got past an issue that touched the app, so no issue behind it was settled either.

### The settle job

The settle job runs after the review and every fix job, whatever their outcome, so an open issue is never left without an owner. It lists every open `review` issue, oldest first, and settles them one at a time, since each settler lands its commits before the next starts.

An issue whose `Run:` line names another run is left alone while that run's review job, or the issue's own fix job, has not completed, since a fixer may still be on it. The jobs are read by their names in `Review.yaml`. Another run's settle job holds nothing, since settle jobs never overlap, and a run that cannot be read holds nothing, so a deleted run never strands its issues. Otherwise one settler session settles the whole issue on a clean checkout of the queue's latest tip, so nothing an earlier settler left uncommitted or unlanded carries in, and each of its findings must reach a terminal state:

- fixed, at its root, with the session's checks run;
- refuted, with the reason the code disproves it;
- recorded, in the owning area's proposal or roadmap page, where the build loop takes it.

A settler never defers and never opens an issue. Its answer is validated against a schema whose outcomes are only those three, and each finding needs exactly one answer. A fix or a record requires a landed commit. An issue with only refutations can close without one. When the settler's commits land, the issue is commented with each finding's outcome and closed. When they do not land, the issue stays open for the next run. When the settler fails, its error is commented on the issue, the issue stays open, and the job goes on to the next issue and ends red. A usage limit stops the loop and leaves unsettled issues open for the next run. A missing or rejected commit leaves the issue open and fails the job. If a previous attempt already landed the change, the next settler cites it as a refutation. No settler starts once `REVIEW_SETTLE_DEADLINE` has passed, which leaves one settler's wall clock below the job's timeout, and a loop the deadline stopped dispatches the next run, since no push may follow.

### The deadline and its one dispatch

The pool starts no new batch once `REVIEW_RUN_DEADLINE` has passed since the run began, and the batches already started finish. The review job's timeout is GitHub's hosted maximum, above that deadline. Windows the deadline or the cap on windows a run reviews left unreviewed are owed, and when the run stopped for nothing else (no limit, no failure, no refused push or unopened issue), it dispatches `Review.yaml` on `ai/queue` once, with `gh workflow run` under the collector's token, so the workflow's own token stays read-only. A workflow group folds the dispatch into any run already waiting. A run stopped by a usage limit, a failure, a refused push or an unopened issue dispatches nothing, since the next push resumes it, and a rerun would meet the same one.

### Range mode

A dispatch may name a `from` and a `to` commit. Steps 3 to 8 then run over the commits between them. Range mode never moves `main`, so its issues are opened and settled the same way, and it names in its summary the `from` to resume with when it stops early.

### The usage limit

By default every session draws on the same Claude account as a person's working session, so the account's limit can run out in the middle of a run. The next push resumes steady state. Every six hours `MergeMain.yaml` also compares the branches and checks for outstanding review issues when the tips match. It dispatches the ordinary review only when work remains. This gives a quiet queue another attempt after a failed run or an exhausted account without immediately retrying the same refusal.

### The dry run

`pnpm -C scripts ai:review --dry-run`, with an optional `--from` and `--to`, prints every window the run plans, with its base and end, and its batches with their file and line counts. It runs no session and pushes nothing, so a plan's size can be checked before a run spends on it.

## Sessions and their models

Batch mode defaults to Claude Opus, by its unversioned alias, so a run always takes the newest one. Opus takes more of the account's shared limit for each batch than Haiku, the default it replaced, so a run may reach that limit sooner; what it leaves unread stays owed to the next run. Setting `REVIEW_MODEL` to `haiku` is the way back without a commit. The workflow reads repository variables `REVIEW_PROVIDER` (`claude` or `codex`), `REVIEW_MODEL` (the selected CLI's model identifier) and `REVIEW_EFFORT` (for example `low`). An empty model selects Opus for Claude and the CLI default for Codex. An empty effort leaves the CLI default. Codex uses the `CODEX_API_KEY` Actions secret and its own billing. All three Claude roles share the model and effort settings and use `CLAUDE_CODE_OAUTH_TOKEN`. When the reviewer uses a different provider, the Claude fixer and settler retain their defaults. The command and child environment are chosen together by `scripts/src/services/review/getSessionCommand.ts`, from the provider's entry in `scripts/src/services/review/ReviewProviderDefinitionMap.ts`: its credential variable, its arguments for a role, and the roles it can run. A provider is added as one entry there and one secret in the workflow; a role outside the selected provider's roles runs under Claude.

- **Reviewer**, one per batch, read-only. Claude uses its read-only tool list. Codex runs in an ephemeral read-only sandbox.
- **Fixer**, one per issue, in its own fix job. It may edit and commit, may defer a finding it cannot settle, and never touches GitHub; the script lands its commits.
- **Settler**, one per open issue, in the settle job. It may edit and commit, and it may not defer: each finding is fixed, refuted or recorded.

The settler runs only on what the fixer left open. A run's spend is still bounded by the files it reads, and a settler's by its issue's findings.

### Native Codex review

Connect the [Codex GitHub App](https://developers.openai.com/codex/integrations/github) to the repository and set the repository variable `REVIEW_PROVIDER` to `codex`. For steady runs this replaces the batch reviewers with subscription review. The collector requests review by comment, so automatic review in [Codex settings](https://chatgpt.com/codex/settings/code-review) is optional. The app controls the model and effort. This path needs no API key or local login on the runner. Explicit range runs still use batch mode, under Codex's CLI with its API key.

After the bundle check the collector pins one built tip on a protected `ai/review/<base>/<head>` branch and opens a pull request to `main`. Pushes to `ai/queue` can continue. The review job serializes snapshots, and a completed app summary wakes it through `MergeMain.yaml`. The scheduled check also recovers missed events. Only a single app-authored version 1 summary for the exact head with completed status and both finding flags false allows the existing fast-forward, after checking ancestry and open review issues. Reactions, receipts and unknown formats leave the snapshot pending. The summary is an observed app format and may change. A push advancing `main` starts another review when the queue is still ahead.

Native review focuses on high-priority issues. A review with findings sends the app's inline comments on that commit through the same review issues, Claude fixers and settlement as batch mode. The snapshot closes without advancing `main`. Missing comments fail the run. Open issues hold the next snapshot until settlement. A fix on the queue needs a fresh review. Native review supplies no unattended writer or conflict resolver. A Claude usage limit can delay fixes, and merge conflicts still require a separate resolution.

## Decisions

- **The run's deadline leaves the rest for the next run rather than failing this one.** A session's own wall clock only ends a hung session, and the run reports it as failed.
- **`main` advances as the prefix grows, behind its issues.** The windows that have passed open their issues before `main` moves past them, and where `main` cannot move yet they wait with their issues, so a timeout or a crash loses only what is still in flight, and `main` never passes a finding no issue holds.
- **Every collector finding is owed an issue.** A finding lives in an open issue until a terminal state closes it, so no finding can be lost to a job that ends early.
- **No pull request per window, no `develop`, no express lane, no repair.** Native review pins one built queue tip at a time. Every commit is reviewed in its window, however small, and a red `main` is fixed on `ai/queue` first, never repaired in place (`AGENTS.md`, step 6).
- **`main` is the reviewed prefix of `ai/queue`.** The review's fast-forward moves `main`, and so does the nightly release's version commit, which the run it starts merges back into `ai/queue`, so `main` is an ancestor of `ai/queue` again within one run, and what `main` holds is what a review has read plus the version bumps of what it read.
- **`ai/queue` is the default branch.** GitHub runs a push-triggered workflow from the default branch's copy of its file, and `main` holds only what a review has passed, so a review workflow on `ai/queue` alone could never run. Renovate also reads its config from the default branch.
- **Renovate targets `ai/queue` and merges by pull request.** Its bumps enter through the queue like a session's commits, so they are reviewed like any other change instead of landing on `main` unread.
- **A review pass improves what is there and adds no capability.** The boundary is drawn by what a change does, never by its size, because the review exists for one end: a codebase of better quality in less, non-duplicated code. While a pass runs — the workflow's or `pnpm ai:review` by hand — a session lands anything that serves that end over code already on `ai/queue`: a finding's fix, a refactor, a duplicate hoisted into a shared package, an architectural simplification, however many files it touches. What waits is new capability — a fleet entry, a proposal unit, a roadmap item, the roadmap line a shipped feature retires — because each fix lands behind every commit already on `ai/queue`, and `main` reaches the fix only once the review has read what landed before it, so a feature landed mid-pass is one more thing between `main` and the pass's end. Feature work resumes once `main` has caught up.
- **Reviewers are read-only, in a worktree at the window's end.** A reviewer reads the code exactly as it will be on `main`, cannot change it, and cannot reach GitHub.
- **A gate that can hold forever is dropped rather than made to wait.** A later step repairs what it would have held, so an intermediate red, even on `main`, is transient.
- **Code under review is fenced as data in every prompt that carries it.** The diff, the findings and the issue body go in a fence longer than any backtick run inside them (`getDataBlock`), so a line quoting the answer format is read as text, not as the answer. The fence is measured over the text after its cut, so a prompt grows by two fences at most, each one backtick longer than the longest run in the text and never shorter than three.
- **The script does every push, issue and summary under its own token.** The session gets no secret-shaped variable but its provider credential, so a finding's text, which came from code under review, cannot direct a push or an issue.

- **The review is the record's only writer, and a record lands only on the tip it was built from.** A session that regenerated the record went stale while it landed, so a landing could not be red-free. Rejected: sessions regenerating it, which is the race itself; a CI job that pushes it, a second writer with its own push right where the review already owns every push to `ai/queue`; CI's build job writing it after a landing, which is stale by the time it lands; a rebuild before each landing, a build per session on a Mac whose bytes are not the record's. The push is a compare-and-swap on the tip, so a record is never pushed stale, and a stale one waits for the next run.
- **`main` moves only to a current record, which overturns the intermediate-red reasoning for this gate.** The rule above accepts an intermediate red on `main` because a later step repairs it. The record is the gate `main` is held to, and `main` is what the release reads, so a window whose end holds a stale record waits for one that holds a current one. Rejected: moving `main` past the stale end and letting the next run repair it, which holds `main` red for the length of a run.

## Constants

The limits, timeouts and excluded paths are named constants in `scripts/src/services/review/constants.ts`, each with its reason beside it.

## The session launcher

Every session goes through one function. It starts the selected command line headless with the role's model and tool flags, sends the prompt on standard input, and kills the whole process tree at its wall clock. It removes every environment variable whose name looks like a credential, except the provider credential the session itself needs. Git and `gh` are authenticated in the parent only, through the credential helper, so a session can read the repository but cannot push or call the API on its own.

A session's output comes back whole when it ends, so the job log holds nothing of a session that never ends cleanly, such as one on a runner GitHub shuts down mid-session. The fix and settle jobs therefore log which issue they are on, and once a minute what the runner has left: free memory, free disk and the three processes holding the most memory (`REVIEW_HEARTBEAT_INTERVAL_MS`). A job that dies with "The runner has received a shutdown signal" then shows in its last lines whether memory or disk ran out and what held it.

When Claude Code reports the account's usage limit, the launcher throws a distinct error, which is what a window's or an issue's limited status catches. Any other failure is a plain error and counts as the batch's, the fixer's or the settler's failed attempt.

## The workflow

`.github/workflows/Review.yaml` runs on a push to `ai/queue`, and on a dispatch that takes two optional inputs, `from` and `to`, which its run step reads from the environment and passes to the script as arguments, never interpolated into the command text.

- The **review** job holds the concurrency group, one for steady state and another for range mode, with cancellation off. One run reviews and one waits behind it, so the next review starts as soon as this one ends, while its fixers are still working. It has a timeout of GitHub's hosted maximum. It builds the infrastructure program after the packages, so the record step reads every recorded row. It uploads each window's findings as an artifact, even when a window failed, so the issues already opened still reach their fixers.
- The **fix** job runs once per issue in `fix_issues`, as a matrix of the same run, with no concurrency group. It checks out the tip of `ai/queue` with the full install, reads its issue's findings file, and runs `ai:review:fix` for it.
- The **settle** job runs after the review and every fix, with the settle concurrency group, which takes one settlement at a time. It checks out the tip of `ai/queue` and runs `ai:review:settle`.

Each job runs with a committer identity that is the repository's own automation account, and the workflow's token is read-only. The pushes, issues and comments use the collector's own token.

## Key files

| File                                                              | Role                                                                                                             |
| :---------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/MergeMain.yaml`                                | merge-back dispatch, scheduled recovery and native review completion                                             |
| `.github/workflows/Review.yaml`                                   | the workflow: its triggers, the review job, the fix matrix, the settle job, and the groups, timeouts and outputs |
| `scripts/src/review/index.ts`                                     | the entry point, `pnpm -C scripts ai:review`, with `--from`, `--to`, `--dry-run` and `--findings-directory`      |
| `scripts/src/reviewFix/index.ts`                                  | the entry point, `pnpm -C scripts ai:review:fix`, the fixer over one issue's findings file                       |
| `scripts/src/reviewSettle/index.ts`                               | the entry point, `pnpm -C scripts ai:review:settle`, the settler over every open review issue                    |
| `scripts/src/services/review/runReview.ts`                        | the review job's half: planning, the pool, the prefix advancing as it grows, `main`, the issues and the dispatch |
| `scripts/src/services/review/recordBundleSizes.ts`                | the record step: a stale record written on the tip and pushed as a plain push                                    |
| `scripts/src/services/review/checkIsRecordVerified.ts`            | whether a window's end holds a current record, so `main` may move to it                                          |
| `scripts/src/services/review/checkIsRecordCommit.ts`              | whether a commit is a record commit the review wrote                                                             |
| `scripts/src/services/bundleSizes/checkIsPureSizeUpdate.ts`       | whether a record change moves sizes only, or also adds or removes a row                                          |
| `scripts/src/services/bundleSizes/renderBundleSizeChanges.ts`     | the record commit's body, one line per row that moved                                                            |
| `scripts/src/services/bundleSizes/parseBundleSizes.ts`            | the rows of a committed record, read back so they compare with a fresh build's                                   |
| `scripts/src/services/review/reviewWindows.ts`                    | the one pool over every batch of every window, the deadline, and each window's worktree                          |
| `scripts/src/services/review/getNewlyPassedWindowIndices.ts`      | which windows joined the passed prefix, in order, as each one settles                                            |
| `scripts/src/services/review/issues/openReviewIssues.ts`          | opens a window's findings as review issues, chunked by the finding cap                                           |
| `scripts/src/services/review/issues/renderReviewIssueBody.ts`     | the one renderer of an issue's body, which the review and the fixer both use                                     |
| `scripts/src/services/review/runReviewFix.ts`                     | the fix job's half: the fixer, its landing, and the issue narrowed or closed                                     |
| `scripts/src/services/review/runReviewSettle.ts`                  | the settle job's half: each open issue settled, its commits landed, and the issue closed                         |
| `scripts/src/services/review/getDataBlock.ts`                     | the one fence each prompt puts the code under review, its findings and its issue body in, as data                |
| `scripts/src/services/review/runSettler.ts`                       | the settler session and its answer, which must settle every finding                                              |
| `scripts/src/services/review/startRunnerResourceHeartbeat.ts`     | the minute-by-minute log line of the runner's free memory and disk and its heaviest processes                    |
| `.github/actions/add-swap/action.yaml`                            | the swap file every review job adds, so the app's typecheck slows rather than ends the runner                    |
| `scripts/src/services/review/checkIsHeldByLiveRun.ts`             | whether a fixer may still be on an issue: its run's review job or its own fix job has not completed              |
| `scripts/src/services/review/checkIsBacklogOwed.ts`               | whether the run stopped for the deadline or the window cap alone, and so dispatches the next run                 |
| `scripts/src/services/review/readReviewWindows.ts`                | plans every window owed, each with its base, end, commits and batches                                            |
| `scripts/src/services/review/getPassedWindowCount.ts`             | the passed prefix: the windows before the first that did not pass                                                |
| `scripts/src/models/review/ReviewFinding.ts`                      | the typed finding a reviewer answers with: file, line, lane, summary and trigger                                 |
| `scripts/src/models/review/ReviewIssueFindings.ts`                | the findings file an issue hands its fixer, validated when the fixer reads it                                    |
| `scripts/src/models/review/ReviewSettlementDispositionsAnswer.ts` | the typed answer a settler gives, whose outcomes are fixed, refuted or recorded only                             |
| `renovate.json`                                                   | Renovate's pull requests, against the default branch `ai/queue`, auto-merged                                     |
| `apps/infra/src/github/branchDefault.ts`                          | `ai/queue` as the default branch, which the workflow runs from                                                   |
| `apps/infra/src/github/labels/review.ts`                          | the `review` label the review's issues carry                                                                     |
| `.agents/skills/code-review/SKILL.md`                             | the review every reviewer runs, with its two lanes and its standing rules                                        |
| `.agents/skills/review-queue/SKILL.md`                            | the session's side: committing and landing on `ai/queue`                                                         |
| `.agents/triage-labels.md`                                        | the review's own label, outside the five triage roles                                                            |

## Notes

- A collector finding lives in the run's summary and, from then on, in its issue until a settlement closes it.
- The collector's token, `REVIEW_COLLECTOR_TOKEN`, is the session account's `gh auth token`, kept in ESC. It also dispatches the workflow, so the workflow's own token stays read-only, and a personal access token or a GitHub App is never substituted for it.
- Shipping a fix to the review's scripts: a settle job already running keeps the code it loaded, so every run whose settle job is in progress and whose head predates the fix is cancelled. Cancelling one lets the queued settle job start, and that one may predate the fix too, so it is checked the same way. `git merge-base --is-ancestor <fix> <head>` tells which.
