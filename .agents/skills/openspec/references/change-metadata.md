# Change Metadata

Read when writing a change's `.openspec.yaml`.

`openspec new change` writes `schema` and a `created` date, which is deleted: the CLI treats it as optional and nothing reads it, so no change carries a date and history is git's. The rest is ours: OpenSpec's own `affected_areas`, and keys of our own with an `x-` prefix, which the CLI leaves to the tools that read them. A page carries no frontmatter, and no status or date fields anywhere — location carries status, git carries history.

```yaml
schema: spec-driven
affected_areas: [<area>]
x-model: <model id>
```

- `affected_areas` names the areas the change moves, the first being its id's prefix.
- `x-model` is the model that wrote the design, or last rewrote its substance, because a design is executed cold later and the reader weighs it by who designed it; git names the committer, not the model behind it. Every open change with a design names one, held by `scripts/src/workspace/agents/changeModel.test.ts`.
- `skip_specs: true` marks a change with no spec delta: a roadmap, a refactor and a pure tooling change.

A change may also name these fields, each optional; the first three are the fleet's, read by `pnpm ai:fleet:next --kind unit` (the `throughput` skill, `references/fleet.md`):

- `x-needs: [game-exports, game-install, media-engine, ...]` — the capabilities a machine must hold to take the change; name one only when a part reads the installed game or its exports;
- `x-touches: ["<glob>", ...]` — the folders a part edits that its Key files table does not already name, quoted so a `*` is not read as a YAML alias;
- `x-waiting: "<blocker>"` — set only while a blocker holds the whole change, such as data nothing has extracted yet, and removed when the blocker clears. A change with `x-waiting` is not offered to any machine, its unblocked tasks included. A blocker on one task of another change is a waits marker on that task instead; a blocker that names no task of another change, such as one task's data or a recording, stays here and holds the whole change;
- `x-phase: <n>` — the Genshin phase the change holds, an integer from 0 to 7; a word or a number past 7 fails the read.

A task whose phase is another than its change's says so with a marker right after its number, `- [ ] 3.1 [phase 6] Text`, an integer from 0 to 7; a marker past 7 is no marker, so its line reads as an ordinary task. A task without one holds its change's `x-phase`.

A task blocked on tasks of other changes says so with one waits marker per blocker, each after its phase marker and after the one before it, `- [ ] 1.5 [phase 0] [waits: genshin-assets-interface-art task 1.1] [waits: genshin-x task 2.3] Export...`, each naming the change and the task it waits on, and each removed when that task is done, so the task stays out of the pick until its last marker is gone. A task that follows an open task of its own change is ordered by its number, so it carries no marker. A change is picked at the lowest phase among its open tasks that carry no waits marker, so a done task's markers never count and a task waiting on a marker does not pick it. A change whose every open task carries a marker is waiting, and its blockers are those markers'. Its `x-phase` is still the lowest among all its open tasks, marked ones included, and a change none of whose open tasks holds a phase is picked at none. A marker is read only in that form, every one on a task line after the phase marker and with the task's number in front; `scripts/src/workspace/docs/openspecWaitsMarkers.test.ts` fails any `[waits` the parser does not read that way, and any marker naming a change that is not open or a task that change lacks.

A change whose first affected area is `genshin` names exactly one phase, its `x-phase`: the phase its tasks hold, which is the lowest whose exit gate fails without it.

Omitted, each reads as empty, so a change with none of them is ready to take on any machine that lends its area. A sequence is written in flow style (`[a, b]`); a bare string where a sequence belongs fails the fleet's read rather than reading as empty.
