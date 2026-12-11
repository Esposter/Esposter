---
name: todos
description: Apply when writing, reading or removing an `@TODO`, a workaround waits on something outside the repo, a fix belongs in another project's repository, an upstream issue or its reproduction is to be filed, or a bump or closed issue may have ended one.
---

# TODOs

An `@TODO` marks a workaround the repository carries because something outside it is not ready yet — an upstream bug, a browser feature, a dependency's release. It is the one comment that states a future, and it is written only because the future belongs to someone else and a link says how to know it arrived.

## Settled — do not re-propose

- **A TODO for our own work** — "retirement removes this", "until the actions name meanings", "clean up once X is migrated". Work of ours is done in the change that finds it, or it is a GitHub issue (`.agents/issue-tracker.md`) or a proposal (the `openspec` skill, `references/page-shapes.md`). A marker for it is a finding to fix now, never a line to reword.
- **A TODO linking one of our own issues.** The issue is the record, and the code carries no marker for it.
- **A pull request to another project's repository, or a fork made for one.** Each one spends a maintainer's review time on a change they never asked for, and for now we keep that cost off them, even when the ask is to fix the gap. A gap only upstream can close goes to the user as its cause, the fix and the evidence. In the repo, it waits as a marker on the upstream record when a workaround is carried, or in the unfiled form when no record exists. A session files the issue once its reproduction holds and the tracker has no issue with the same cause, which takes a comment instead ("When no issue exists yet"), and `pnpm ai:todos:report` lists every unfiled marker still to file; the report is drafted as `references/upstream-reports.md` says.
- **A condition in words in place of the link** — "once nuxt fixes its types", "in nitro v3". Nobody can check it, so it reads the same the day the condition is met as the day it was written; the link is what a later reader opens to find out.

## Never blocked

A gap outside the repository never holds a change back. Take the form that works today — an override, an option held off, a less tidy spelling, a documented limit — ship it with its marker, and leave the cleaner form to the day the link resolves. A change is not parked, narrowed or reverted to wait for the tidy version. Where only part of a change meets the gap, that part carries the marker and the rest lands. Our own part that cannot be finished now goes to the change's tasks, never to a marker, and the rest lands the same way.

## The form

The marker is followed by the link and nothing else first — `scripts/src/workspace/docs/todos.test.ts` fails any tracked file, prose aside, where it is not:

- `// @TODO: <link>` in TypeScript and a `<script>` block, `<!-- @TODO: <link> -->` in a template, `# @TODO: <link>` in YAML.
- `package.json` has no comments: the `"scriptsComments"` string is the `package-scripts` skill's (`references/scripts-comments.md`), in this same form.

**The link is the thing whose resolution ends the workaround** — the upstream issue or pull request, the "webstatus.dev" feature, the release. A search result, a discussion that tracks nothing or a docs page does not end anything. When no issue exists yet, one is filed upstream before the marker is written, and a limitation upstream closes as won't-fix or documents as intended is no longer a TODO: the workaround is permanent, so it keeps a plain comment saying why, and that comment may cite the upstream record.

**When no issue exists yet and none is filed now**, the marker says so in place of the link — `// @TODO: no upstream issue — <what waits, and on whom>` — naming the repository to file against. The marker is the one reminder: `pnpm ai:todos:report` lists it until it takes a link, so no list beside the tree is kept. A session files the issue once its minimal reproduction is proven and the tracker holds no issue with the same cause (`references/upstream-reports.md`); an open issue with the same cause gets a comment with the reproduction instead, and the marker links what was filed or found.

**What to remove follows the link, in one clause, when it is not obvious** — `— drop getSynchronizedFunction once Nitro awaits its plugins`. A marker over a single-purpose line (`// @TODO: https://github.com/vuejs/core/issues/11371` on a `Props` the compiler cannot resolve yet) needs no clause: the line under it is what goes.

## Where it sits

On the workaround itself — the line, block or file the fix deletes — as an own-line comment above it with the placement rules of the `formatting` skill ("Comments"). A workaround spanning a file carries it as the file's first line. The same marker repeated at every site of one upstream bug is deliberate: each site is simplified in place the day it can be, so the repetition is not a duplicate to collapse.

## When to revisit

A marker is revisited on every bump of the package it links and whenever its issue closes; the workaround and its marker are removed in that commit once the fix is released in the resolved version (`references/revisiting.md`).

## Reference pages

- `references/revisiting.md` — when bumping a package a marker links, or a linked issue may have closed.
- `references/upstream-reports.md` — when a gap only upstream can close is written up and filed: the proof steps, the section order and the plain-language rules.
