---
name: no-compatibility-debt
description: Apply when planning, building or reviewing a refactor, migration, rename, or schema or data-shape change, or a plan staging one, and whenever a change keeps an old name, shape, path or behaviour beside its replacement.
---

# No Compatibility Debt

Nothing in this repository keeps an older version of itself working. The argument, the correction flow and what it rules out are `openspec/specs/architecture/no-compatibility-debt/design.md`; this skill is the trigger that puts that page in front of a session while it is still planning, and the index of the skills that own each narrower case.

## Settled — do not re-propose

- **A migration staged behind a compatibility path** — an adapter that runs the old shape beside the new until a later phase deletes it. It is the same second code path that design refuses, only scheduled; the plan's own "phase 3 deletes it" is the step that slips.
- **"Both shapes for now" because the move is large.** Size is a reason to script the move, never to keep two shapes.

## Rules

- **Every package is experimental: a removal or rename of an export needs no breaking-change marker, changelog line, deprecation shim or alias.** The stability rule is `openspec/specs/architecture/monorepo-tooling/design.md`, Stability.
- **Read a plan for a second shape before building it.** A proposal, a refactor plan or a brief that keeps an old form working for any stretch — an adapter, a shim, a dual read path, a flag between two implementations, a deprecation window — is revised first (`openspec/specs/architecture/no-compatibility-debt/design.md`, "What this rules out").
- **A migration is a series of whole-tree commits.** Each one moves every caller, scripted where the move is mechanical, and deletes what it replaces in the same commit; a behaviour guard written before the first one (a replay digest, a snapshot) proves each commit preserved behaviour, and goes in the last.
- **Only per-unit work no tree-wide commit can do gets a ledger** (the `sweeps` skill) — judgement a unit's own evidence settles, never the old shape waiting to be removed.
- **The owners of the narrower cases:**
  - when a name is wrong — corrected in place, never aliased (the `naming` skill);
  - when a persisted client shape or a D1 row changes — the latest shape only (the `zod` skill, "Persisted Data — Latest Shape Only");
  - when a schema change leaves stored data behind — backfilled, never held for the deployed code (the `backfills` skill);
  - when a deployed identity is wrong — renamed through a preview (the `pulumi-infra` skill, `references/migrations.md`);
  - when a published package's export is renamed or removed — a `refactor`, never a major (the `package-scripts` skill).
