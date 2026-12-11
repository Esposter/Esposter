---
name: finishing
description: Apply when asking what a change still owes ('are we missing anything', 'is this done', 'what else does this need'), the `/finishing` command, or the end of any change, finished or not.
---

# Finishing — What The Change Still Owes

Working is not finished. This page answers one question: **what this change owes beside its code, and whether it has been paid.** It states no rule of its own. Every row names an owner, the owner decides, and the row reports what the owner said.

## Settled — do not re-propose

- **A changelog line or breaking-change marker as an audit row for a removed export.** Every package is experimental (`openspec/specs/architecture/monorepo-tooling/design.md`, Stability), so the audit never owes one.
- **Gating the audit on the change being finished.** It is asked most often mid-change, as a reminder; a row the diff cannot answer yet is `not yet`, and refusing the whole table over it would make the one moment it is most useful the one moment it does nothing.
- **A third lane inside `code-review`.** The review lanes settle code by reading it; most rows here have no diff to read at all — an unwritten test, an unswept ledger row, a diagram nobody updated — and folding them in would give the review skill a second topic, which is a split rather than a lane (the `skill-authoring` skill, `references/splitting-a-skill.md`).
- **Restating a row's rule here.** Every row is a pointer by construction; the moment one explains its owner's rule there are two copies of it, and this is the page that goes stale first (the `skill-authoring` skill, `references/one-owner-per-topic.md`).
- **A row for the checks.** The touched tests are mechanical, run once after all the edits going out together, and the rest are CI's — all of it owned by `running-checks`, so an audit row for them would be a second place to forget them.
- **Auditing a batch once, at its end.** A batch's changes share files, so one audit over the whole batch mixes one change's findings into another's diff, and its fixes land after the work they should have shaped. Each change is audited as it lands (see _When it runs_).

## When it runs

The order of the ritual, and the commit and push that close it, are `AGENTS.md`'s "Finishing a change". This is the audit inside its review, test and specs steps — the ones before the tests.

**It runs at any point, and it is a reminder before it is a gate.** Asked mid-change it reports what is owed so far and marks the rows the diff cannot answer yet as `not yet` — never a refusal to run, and never a demand that the change be finished first. Asked at the end it is the same table with every row answered. Run it unprompted at the end of a change; run it on request whenever.

**Scope the audit to the same diff a review would take** (the `code-review` skill, `references/diff-window.md`). A row is asked of that diff, never of the repository. In a batch of changes that diff is the one change's own commits.

**Per change, as each one lands.** When a change's tasks are done, run the audit on that change alone before the next change in the batch is reviewed. Report its table, make each verdict's fix as its own commit, and push it as it is made, so the work is saved row by row. The end-of-change run is this same table, not a second audit, and a change that ran it per row does not run it again at the end.

## The audit

| The change may owe                                               | Ask                                                                                                                                                            | Owner                                              |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **A review, both lanes, every finding fixed**                    | quality and correctness over the diff, and no confirmed finding left open this round                                                                           | `code-review`                                      |
| **Tests**                                                        | the one test each confirmed fix earns, proved by reverting the fix, nothing an enforcer already owns, and the deletion of every test the change made redundant | `testing`, `test-values`                           |
| **Placement and cost**                                           | where the work runs and how it is shaped, not how fast the unit is                                                                                             | `runtime-efficiency`                               |
| **Spec prose and its diagrams**                                  | the owning spec and design, every diagram whose edge or box the change made false, and the requirement a fixed defect broke                                    | `openspec`                                         |
| **A README**                                                     | an inventory, a script table or a documentation link the change made incomplete                                                                                | `readme-standards`                                 |
| **A skill**                                                      | a convention this change settled, or a skill claim it proved stale — grep `.agents/skills` for the form the change replaced, examples included                 | `skill-authoring`                                  |
| **A backfill**                                                   | whether stored data no longer parses under a shape the change made                                                                                             | `backfills`                                        |
| **A check against the game**                                     | whether what a Genshin screen, scene or motion shows was compared with the game itself, not only re-approved as our own image                                  | `genshin-parity`                                   |
| **A bench report**                                               | whether a benched unit changed, so its committed report is stale until the bench reruns                                                                        | `bench`                                            |
| **An open ledger row over the files touched**                    | whether a sweep still lists this unit unswept, which is a commit ahead of the change                                                                           | `sweeps`                                           |
| **An `@TODO` added, or one the change ended**                    | whether a workaround waits on something external, and whether a bump or a closed issue ended one                                                               | `todos`                                            |
| **An enforcer instead of a repeated finding**                    | whether the same finding has now been written twice                                                                                                            | `sweeps`, `oxlint`                                 |
| **An enforcer the change made unnecessary**                      | whether a lint rule or test now guards something deleted, or a shape that can no longer be written                                                             | `invariants`                                       |
| **An open proposal the change built, or moved the ground under** | whether it shipped one, whether each task the diff did is ticked, and whether it edited a file an open proposal's Key files table names                        | `openspec`, `building-proposals`, `product-review` |
| **A decision the change made and left unwritten**                | a larger part it knowingly left out, or an idea it declined, that the next pass would find as a gap                                                            | `openspec`, `building-proposals`                   |

A behaviour change and a diagram have no name to grep, so the stale sentence fails nothing and is found from the code instead (`AGENTS.md`, "Finishing a change", the specs step; the `openspec` skill, `references/diagrams.md`). Their rows are only the reminder to run that lookup.

## Report every row, including the empty ones

A row is answered with a verdict, never with silence — **"nothing owed" is a result, and an unmentioned row reads as an unasked one.** Report the table, one line per row, then do the work the verdicts name.

The rows are independent, so an owner that finds nothing does not excuse the next: a change can be clean in both review lanes and still owe a diagram.
