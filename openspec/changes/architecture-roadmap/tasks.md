# Roadmap

Open work, each item linking its proposal. Rationale lives in [serialization](../../specs/architecture/serialization/README.md).

## Next

- [ ] [Derived fields](../architecture-derived-fields-program/design.md) — every server-derived column declares its kind once, beside its definition, and that one declaration drives its database maintenance, its write answer, its client prediction and its types, in place of the hand-written count arithmetic, the count-only store and the count lint list. Built as four changes in order, each linked from the program's design. **Done when** every change in the program is archived, and the count lint selectors are gone.
- [ ] **Waits markers name every blocker.** A task's waits marker, which names a change and a task, parsed by `scripts/src/services/fleet/parseProposalTasks.ts`, names one blocker, so a task waiting on two open tasks loses the second from the machine-readable hold. `genshin-pipeline-acceptance` task 1.1 waits on provenance tasks 2.4 and 3.1, and `genshin-windrise-derivation` task 1.2 waits on ground-detail tasks 2.2 and 2.3, so each marker names only one of them. Decide the multi-blocker grammar in the [phases design](../genshin-phases/design.md), which owns the waits rule, then parse it and name every blocker on those two tasks. **Done when** a task naming two open blockers stays out of the pick until both are done, and those two tasks name both of theirs.
