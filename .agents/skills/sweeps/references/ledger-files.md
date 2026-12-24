# The ledger file

Read when writing, merging or retiring a ledger in `.agents/ledgers/`, or keying a note — what one file may hold, and what decides whether a new convention joins an existing question or opens its own. This page holds the whole rule; `SKILL.md` keeps the rules for running a pass.

## What a ledger holds — and nothing else

**A ledger is progress state, not a document.** Every explanatory line in one is a line the skills and docs already own, paid for twice and drifting from the moment it is written. What earns a place is only what exists nowhere else:

- **The index row** (`.agents/ledgers/README.md`) — the ledger, its rules owner, what one unit is, and the `Scope` pathspecs its domain covers. This is the sweep's whole metadata; there is no second metadata block below it, and a scope in particular never moves into the ledger file (why is `references/standing-resume.md`). What granularity a unit is dated at is not carried beside the unit either: it restates the unit in other words, and the promoted ones are the folder link.
- **Cells are the tracked files.** A file-based question lists no units. Its cells are the tracked files its `Scope` names, and a new file is open when added. A sample draws clusters of open files when it is asked (`references/windows-and-convergence.md`). The [coverage design](../../../../openspec/specs/architecture/agent-configuration/design.md#sweep-coverage) defines how a folder trailer reaches those cells.
- **Notes** — a `| Unit | Notes |` table, in the question's own file or in a file of its folder holding only that question's notes, a row keyed by the tracked paths it is about (a file, or a folder for every file under it, several separated by commas) and only where something is noted: a boundary, a carve-out or a warning the next pass needs, in the present tense. Append ` — the rest` to a directory to exclude files and subtrees named by other rows in the table. A note on a tree several rows share is one bullet under the table naming the tree, rather than a copy in each row. The precheck fails a row naming a path no tracked file is at or under. The formatter leaves `.agents/ledgers` alone and a table is written with one space round each pipe, since an aligned table pads every row to its longest key and one long path list made a ledger a megabyte, more than a reader loads.
- **No state.** The trailers are the record — `Ledger: <ledger> | <paths>` on the pass, `Reopens: <ledger>` for a whole ledger or `Reopens: <ledger> | <paths>` for the files an invalidating rule change reaches, `Ledger: <ledger> | <paths> | <date> · <model>` to carry a pass no trailer recorded — and `pnpm ai:sweep:status` prints each question's folders still holding open or sampled files, and an entity ledger's units with their date and model, or `—`. A renamed file is a new file, open, except that a rename keeping its content carries the dated pass with a dated trailer naming the new path, and `pnpm ai:precheck --fix` moves the rows the derived ledgers keep for it. The status also prints how many trailers name a unit no ledger holds, and `pnpm ai:land` refuses one in the commits it lands; a printed one is read past once its successor carries a date, never suppressed, since a list of answered trailers is a roster that drifts.
- **Entity ledgers** — a ledger whose unit is not a set of files (a catalog entry, a skill, a spec folder, a kit overlay) takes its units from the listing `LedgerUnitsMap` names, and keeps a row only for a unit it has a note or a verdict on. `scripts/src/workspace/ci/precheck.test.ts` fails a row naming a unit the tree no longer derives, an entity ledger's against its listing and a question's against its cells.
- **Nothing a past pass did.** A Note listing the renames a pass made, or a paragraph narrating a split, a merge or a retirement, is a changelog: it describes a repo that no longer exists, it is stale the moment the next commit lands on those files, and git already holds it in full. What a pass found goes in its **commit message**; what a pass decided goes in the owning **skill**; the ledger keeps only what is true right now. A ledger that is deleted — retired to an enforcer, or absorbed into another — leaves no tombstone behind it, because its rule already lives wherever the enforcer or the surviving ledger's skill states it.
- **The find recipe** — the greps or commands specific to this convention, as bare patterns. Only where no skill states them.
- **Exclusions** — units deliberately out of scope, one clause of reason, so the next pass does not re-litigate them.
- **Next enforceable** — the part of the convention a lint rule or test could take over, and only while something is left to hand over. A part judged undecidable is a decision rather than progress, so it goes to the owning skill's `## Settled — do not re-propose` list with its one clause of why (the `skill-authoring` skill, `references/settled-lists.md`), never to a second list here that would read as pending.
- **Open findings** — only while one is genuinely open. A closed finding is deleted: its rule is in a skill, its invariant is in a test, and git holds the argument.

**A question with several notes files is a folder.** Its `README.md` holds every item above but the notes, open
findings included, and each other file in it holds notes and nothing else, so a finding kept on one has put it in
the one place the shape does not allow.

**"The current shape is already right" closes a finding — by documenting it, never by leaving it.** A finding that survives several passes is usually not unresolved; it is resolved and unrecorded. Someone keeps rediscovering the same duplication or asymmetry, reasoning about it, concluding the existing shape is correct, and writing that conclusion nowhere — so the ledger keeps it open and the next pass pays for the reasoning again. Three outcomes, and a finding must reach one of them:

| Verdict                            | Where it goes                                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| The code is wrong                  | Fix it; delete the finding                                                                                    |
| The code is right                  | Write the **why** into the owning spec or skill (a diagram if it is an ordered mechanism); delete the finding |
| Genuinely undecided — needs a call | Stays, with the decision named and the options stated                                                         |

Deleting a "code is right" finding without recording the rationale is the same failure as deleting a docs tombstone: the reasoning dies and the finding gets re-raised. The ledger holds coverage, so the rationale never stays there — it moves to whatever owns the topic.

Anything else — what the convention says, why it matters, how a pass is run — belongs to the owning skill and is not repeated here.

**State lives in the trailers.** Neither the index row nor a ledger file restates how far a sweep has got: no tick counts, no per-area status column, no date. A stored number is a second copy of the truth that drifts, and it turns every pass into a write to a file other passes are also writing; `pnpm ai:sweep:status` counts each ledger's units by state whenever it is asked. The index row changes only
when its metadata does — a ledger added or retired, or its `Scope` rewritten (`references/standing-resume.md`).

## Does it earn a file, and what is a cell

- **Every skill that governs a tree the repo holds has a ledger, however small the tree.** A pass is cheap and getting cheaper, and a skill with no ledger is one nobody reads for — a finding against it waits for someone to trip over it. Leaving a skill unledgered until its tree is worth a sitting is rejected: its findings are raised rather than swept, and nobody reads for it. The skills with none govern a session rather than a tree (`git`, `review-queue`, `running-checks` and their kind), or are lenses the `quality` ledger's lane already reads with (the `over-engineering` skill and the `fallacies` skill, each `SKILL.md`). A mechanical pass with no owning skill is still just the change.
- **One question per file.** A convention another ledger already asks joins that ledger ("A ledger is keyed by its question, never by its address", on this page); one that asks something different opens its own, however far its files overlap.
- **A cell is a file, and a sitting reads a cluster.** A unit sized in advance either is too big to read, so a pass greps and ticks a row nothing read, or goes stale as files move. So a file is the cell, and the sample cuts the open files into clusters when it draws: path order, folder boundaries preferred, at most `CLUSTER_FILE_CAP` files and `CLUSTER_BYTE_CAP` bytes, a file past the bytes reading alone (`scripts/src/services/sweeps/ledgerCoverage/constants.ts`). A cluster is stored nowhere, so none can outgrow a pass, and the trailer a reader writes names the files it read.
- **A migration is not a sweep.** Work gated on an external trigger (upstream shipping a feature) is tracked by its blocker table in its own design, not by coverage.

## A ledger is keyed by its question, never by its address

Two ledgers reading the same files is **not** duplication on its own. `ux` and `vue-components` both read
`app/components`, and they are two sweeps because they ask two questions of it.
They merge only when the question is the same — two ledgers reading `.agents/skills` against `skill-authoring`
are one ledger, since each pass would hand the other its findings.

The reason is attention: a pass carrying one question finds what a pass carrying twenty skims past. Passes differ by **question**, not by **address** — so widening a
ledger's rule set to cover more of a file is how a sweep quietly becomes a skim, and an area-keyed "cleanup"
ledger is that mistake at its widest. When a rule set has no ledger, the answer is a new ledger, not a wider row
on an existing one.

Its corollary bounds the count: a ledger is worth opening only for a convention **no enforcer already decides**.
A rule that oxlint or typecheck checks needs no coverage table — it fails on the line that breaks it — so the ledgers
that earn their file are the read-only-detectable ones: a helper that already exists, a name that means the wrong
thing, a guard held on one path and not its sibling.

**A new convention joins the ledger that already asks its question** — the one whose owning skill now states it — and adding it reopens that question as any rule change does (`references/standing-resume.md`, "A rule change reopens what its recipe finds"), because a cell swept against a narrower rule set is not swept against the current one and there is no partially-swept state. Sharing a file set with an existing ledger is not what decides this; the question does, as the section "A ledger is keyed by its question, never by its address" on this page sets out.
