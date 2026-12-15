---
name: code-review
description: Apply when handed any review or cleanup request, choosing a review's scope, deciding whether to run another round, or applying fixes from one.
---

# Code Review — One Entry Point, One Thread

Every review request — `/code-review`, `/simplify`, "review this", "review PR N", "clean this up", post-merge audits — is answered here, in the main session. **Read the code and report what you find, judging every candidate yourself.** There is no workflow script to invoke — not the built-in `Workflow({ name: "code-review" })`, and no workflows directory under `.agents/`.

Never use the built-in `/review` command, the built-in `/simplify`, or a plugin skill named `code-review` — all answer to "review this", and several overlapping commands is how the shallowest one gets picked.

## Settled — do not re-propose

- **A removed export reported as owing a changelog line or a breaking-change marker.** Every package is experimental (`openspec/specs/architecture/monorepo-tooling/design.md`, Stability), so the reviewer never reports one.
- **A finder and verifier fan-out run by a workflow script — rejected.** The old direction was one thread: the main session reads everything, and no agent judges a claim it did not form. Overturned: a window too wide for one reader is read by `haiku` subagents, one per batch, each returning candidates from its batch with the reviewer prompt (`scripts/src/services/review/getReviewerPrompt.ts`) and batch caps (`scripts/src/services/review/constants.ts`) of CI's review pool; the main session still judges every candidate itself, under "The trigger rule" and "Refute first", before anything is reported. A cold agent re-deriving a diff is paid per batch, not per candidate, so the main context keeps the findings and not the file dumps.
- **Measuring candidate counts, per-lens ceilings or token estimates.** Nothing publishes them, and a prose number with no way to fail is one that fails silently and forever (`references/fixing-findings.md`, "Restated a number the code could publish").
- **An all-`minor` round as the stop — rejected.** Minor findings looked unbounded only because a round re-read the window it had already read. A round over the previous round's fix delta shrinks, so a review ends at an empty round and a `minor` is fixed and its fix reviewed like any other (`references/fixing-findings.md`, "The stop rule").
- **A review run over a backlog of already-merged work.** Each run costs a large share of a session's tokens and reads code that has since moved. Review what lands now; a merged path that needs a look is read directly, not by a review run over it.

## The two lanes

| Lane            | Looks for                                                                                                                                                                                                                                                                               | Settled by                   | Severity                       |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------------------------ |
| **Quality**     | reuse (a helper that already exists), simplification (derivable state, copy-paste variation, dead code), efficiency (repeated I/O, sequential independent work, closures pinning large scopes), altitude (a special case layered on shared infrastructure that should have generalised) | looking at the code it names | always `minor`                 |
| **Correctness** | defects, plus a convention in `AGENTS.md` or a skill that the code breaks                                                                                                                                                                                                               | "The trigger rule"           | `critical` / `major` / `minor` |

**Both lanes run by default.** "quality only" (the request `/simplify` maps to) or "correctness only" narrows to one. The lanes never merge: a quality finding is a preference with a cost, a correctness finding is a claim that something is wrong.

**Every file in the window is in scope, whatever its extension** — prose included. A spec, a skill, a ledger, a README, a config file and a migration are each reviewed against the rules that own them, in both lanes: a paragraph restating a rule its owner already states is a quality finding, and a page whose claim the code contradicts is a correctness one. Nothing is skipped for being "not code" except generated output, lockfiles and binaries, which are named as skipped rather than silently dropped.

**Never write a finding in either lane for something an enforcer already owns.** Typecheck, lint and the suites decide everything mechanically decidable and fail the build on it (the `skill-authoring` skill, `references/enforced-rules.md`). What is left to this skill is the quality cleanups nothing mechanical can see and the correctness defects this repo's shape makes likely — which is why every one of the latter carries its trigger.

## Load only the rules the window needs

The conventions a finding cites live in the domain skills; **read the window's file list first and load only the skills its files hit** — the routing table is `references/rule-routing.md`, and its last row applies to every file. A row loaded and found clean is a result; say so.

## The loop

1. **Scope.** Pick the window — `references/diff-window.md` for a change, `references/area-window.md` for a subsystem with no change. Do this before reading anything: a window chosen afterwards is the window that flatters what you already read.
2. **Read.** The diff, plus every file it touches, plus one hop out of anything load-bearing (the caller, the callee, the primitive it wraps). Generated files, lockfiles and binaries are skipped — **say so**, because "no finding against the snapshot" must never read as "the snapshot is clean".
3. **Find, per lane.** Quality candidates and correctness candidates, kept apart. For a wide window, one `haiku` subagent per batch returns candidates from its batch (the Settled entry above); the main session reads each candidate's cited code before it counts.
4. **Refute, then report.** Every correctness candidate goes through "The trigger rule" and "Refute first" on this page. Quality candidates skip this — they are settled by the code they name.
5. **Report** the table (`references/reporting.md`), then fix (`references/fixing-findings.md`), then check and commit. **Then loop: the next round is step 1 over the fixes just committed**, and the review is done at a round that confirms nothing (`references/fixing-findings.md`, "The stop rule").

### The trigger rule

**A correctness finding is not reportable until you have written the concrete trigger** — specific inputs or state, leading to the specific wrong output, crash, or corrupted row — **and opened at least one file the claim depends on that you had not already read when you formed it.**

If you cannot construct the trigger, it is not a finding; it is a feeling about the code, and it belongs in the quality lane or nowhere. If the file you open refutes it, delete it and do not report the near-miss.

The hops that settle almost everything, cheapest first: for a line in a `.vue` file, which side of `</script>` it sits on (a template reads a script ref unwrapped, so `ref` there is its value and `ref.value` is the `.value` the `vue` skill bans; a claim about a ref in a handler is read against that side); one step out to the caller or callee; the dependency's **real source in `node_modules`**, never its reputation; `git log -S <symbol>` or `git log -L <range>:<file>` for "was this guard ever here", which only a session with a shell has (a headless reviewer reads with `Read`, `Grep` and `Glob`, so it settles the claim from the files and the written record); the written record ("The written record wins" on this page).

### Refute first

For each correctness candidate, **spend the first pass trying to break it, not to confirm it.** Ask what would have to be true for the code to be right, and go look for that. A candidate you only ever tried to confirm has not been verified, however confident the wording.

This is the whole of verification, and skipping it fails one way: the finding is plausible, well-argued, and wrong.

**Nothing unsettled ships.** There is no PLAUSIBLE disposition — a candidate is confirmed with its trigger, refuted, or deleted. The one exception is a trigger that genuinely cannot be settled from the repository (a production-only config value, a cloud service's runtime behaviour). That never becomes a table row: write it as a single line below the table naming the blocker and the fact that would settle it, so the user is asked for evidence rather than handed a verdict nobody reached.

## The written record wins — never re-litigate a settled decision

**Grep `openspec/`, `.agents/skills/**/*.md` and `.agents/ledgers/**/*.md` before reporting a finding that argues with a decision.** Why that is the dominant false-positive class, what counts as the record — the deep dives and a comment beside the line included — when a settled decision is a finding again, and how one is overturned so the old direction does not stand beside the new one: `references/written-record.md`.

## Reporting — `references/reporting.md`

**Show the user every finding, as one compact table and nothing per-finding beyond it.** Never jump to fixes and report only what changed — the visible findings list is the deliverable. Emit the table **flush-left at the top level** of the message, never indented or nested in a list, blockquote or code fence: an indented table degrades into dot points, which is the failure this format exists to prevent.

## After the table — `references/fixing-findings.md`

**Deciding whether another round is owed, and applying the fixes**, is `references/fixing-findings.md`: the stop rule (a review loops over its own fix delta until a round confirms nothing), the verify-fix-check-commit sequence, the order of work (root cause → converge the call sites → docs and skills → then one check pass), and the regression checklist that is the block to paste into a delegated fix round.

## The skill improves itself

**`.agents/` is never excluded from a review window**, however tooling-shaped the window looks. This tree is edited nearly every round, and reviewing its own last round's edits is how the review compounds instead of drifting. Never put `.agents/` in a target string's exclusions and never pick a window that stops short of it. Findings against it are ordinary findings — same table, same rules, no special casing.

After the findings table, one question — **what did this round's own evidence say about these instructions?** (`references/meta-pass.md`) — and a round that changes nothing about this skill is a valid outcome.

## Reference pages

- `references/diff-window.md` — when picking the window for a review of a change, before reading any code.
- `references/area-window.md` — when picking the window for a review of existing code with no change: a subsystem and the docs governing it.
- `references/rule-routing.md` — when the window is chosen: which skills its files make you load.
- `references/written-record.md` — when a candidate finding argues with a choice the code makes deliberately.
- `references/reporting.md` — when writing up a round's report.
- `references/fixing-findings.md` — when a round has reported: whether another is owed, and applying the fixes.
- `references/meta-pass.md` — when a round's findings table is written, once per round.
