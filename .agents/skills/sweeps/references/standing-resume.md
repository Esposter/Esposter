# Resuming a standing sweep

Read when picking a sweep back up, or when writing or widening a ledger's `Scope`. `SKILL.md` keeps the one line; this
page holds why every sweep is standing and how one resumes.

## The command

`pnpm ai:sweep:status <ledger>` runs first and prints each unit's date and model from the trailers; a trailer it reports as naming no unit the ledger holds is a unit reworded or renamed since its pass, which opens at `—`. A pass then resumes from what changed since the unit's date rather than re-reading it, over the pathspecs the
sweep's **`Scope`** declares in `.agents/ledgers/README.md`:

```bash
git log --since=<Last swept date> --name-only --pretty=format: -- '<pathspec>' '<pathspec>' | sort -u
```

Everything outside that list was swept at the last pass — skip it rather than re-reading it. A row still at `—`
has no date to resume from and is a first pass over the whole unit, and so is a unit whose model is older
than the sitting's (`SKILL.md`).

**Each pathspec is quoted, one argument each.** Git does its own matching, and a wildcard that reaches it
unquoted is expanded by the shell against the working directory first — which narrows the scope silently rather
than failing: `*README.md` unquoted becomes the single README at the repo root, so the `docs` sweep resumes over
one file and reports every other tree as clean.

## A resume set the size of the whole unit is a move, not churn

The `git log` under "The command" reports a file as changed whenever a commit in the range touched its **path**, and a
repo-wide relocation touches every one of them. Under a pathspec the rename is not even visible as a rename:
`git log --name-status` limits itself to the new path, so the old half is outside the filter and every entry
comes back `A`. The tell is the shape of the answer — a resume that returns the unit's whole file list, when the
row was dated precisely because nothing much has happened there since.

So when a resume set is close to the unit's own size, find the commit before believing it:

```bash
git log --since=<Last swept date> --format="%h %s" -- '<pathspec>' | tail
git show --name-status --format= -M <suspect> | awk '{print substr($1,1,1)}' | sort | uniq -c
```

A commit whose status tally is `R` and nothing else changed no content, so it is not work for a content sweep.
Subtract its files and resume over the remainder:

```bash
git show --name-only --format= <move> | sort -u > moved
git log --since=<Last swept date> --name-only --pretty=format: -- '<pathspec>' | sort -u | comm -23 - moved
```

**The move also hides everything before it.** A pathspec on the new path matches no commit that touched the old
one, so a resume dated before a relocation reports only what changed after it. Pass both paths for any window that straddles a move, and map the old prefix onto the new before dedupe.

Left unchecked this is the silent scan of `references/find-recipes.md` inverted — rather than reporting nothing and reading as
clean, it reports everything and reads as a tree nobody can afford to sweep, which is how a row that is a handful
of files of real work gets deferred as several sittings.

## Scope is the convention's domain, not the union of its cells

A scope narrower than the convention's domain hides the files outside it from every sample, and a file nobody has touched
since the date changes nothing in a resume, so a tree the scope misses stays invisible for as long as it stays quiet.
Read the scope's own directories beside the tree the convention reaches:

```bash
find <scope directory> -maxdepth 1
```

A directory the scope leaves out is a tree the question never reads, so the scope is widened to it. A new workspace
member or a new top-level directory is a file listing away from being a cell the day the scope names it.

That is also why `Scope` lives on the index row and never inside the ledger file: a resume reads the index to
find which files to run against, so a scope stored past that point cannot be reached without opening the thing it
was meant to locate.

A pathspec that resolves to nothing is the silent scan (`references/find-recipes.md`) wearing a different hat — it reports no work and
reads exactly like a swept tree, and nothing else would notice, because a scope is prose to every other tool. So
`scripts/src/workspace/agents/ledgerScopes.test.ts` holds every pathspec in the index to something that exists, and holds every ledger
to declaring one.

## A rule change reopens what its recipe finds

A change to a rule runs that rule's find recipe and writes one `Reopens: <ledger> | <paths>` trailer for each path the recipe hits, in the commit that changes the rule. A rule with no recipe reopens its whole question with `Reopens: <question>`, and the question goes back to sampling (`references/windows-and-convergence.md`, "Sampled clean") rather than to a read of every cell. A skill edit therefore costs a pass over what it touched, or about thirty cells, and a rule earns a recipe, or a lint rule, by being cheaper to reopen. The recipe stays where the rule's owning skill or the ledger's `README.md` keeps it; the status runs none itself (`SKILL.md`, Settled).

## A fully dated ledger is kept

A `—` in the status is unswept, and **a fully dated ledger is kept, not deleted**: its cells and its trailers answer "was this tree swept, and when" in one `pnpm ai:sweep:status` read, which `git log` alone answers only by archaeology from someone who already knows what to look for. Those dates are also what the next convention change is scoped against.

## Every sweep is standing

There is no one-shot mode. A convention applies to the code written **after** the sweep as much as to the code
written before it, so a ledger that could be finished would only be re-opened by the next feature — and a mode
column whose every row says the same thing is noise. A unit's row carries a date rather than an end: it means
the rules held there on that date, nothing more.

**A unit is only as current as the model that read it.** The status names the model beside the date, taken from the sweep commit's `Co-Authored-By` trailer or the model a carried trailer names, and a unit whose model is older than the sitting's is open for a first pass over the whole unit rather than a resume from its date — a stronger model finds what the weaker one read past, so an upgrade reopens every ledger with no trailer and no edit to any file.

Which ledger a new convention joins, and why that resets its dates, is `references/ledger-files.md`.
