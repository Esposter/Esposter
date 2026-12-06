# One owner for the lint toolchain's gates — design

## Context

A rule has one owner. The plugin gate was stated twice, with the skill holding the three permitted lists and the spec holding a retirement scenario that reaches them. The skill's table of plugins repeated what each plugin's header and the plugin folder already say, so it was a third statement that could disagree.

## Decisions

**The spec owns the gate, the skill owns how it is asked.** The requirement carries the three lists as the contract, and the skill's gate bullet keeps the questions in the order the tree asks them and links the requirement. Rejected: the exemption as a new sentence beside the old scenario, which leaves two statements to reconcile. Rejected: retiring `error-alert` to a review rule, since the double-toast guard it enforces is the one way a caller alerts a rejection, and a review cannot see a `createAlert(error.message)` the way a selector over the call can.

**The per-plugin table is deleted, not repaired.** Every row restated a header, and each new plugin owed a row nobody would be told about. The gate is re-read when a plugin's scope is touched, against the plugin's own header and the three lists. Rejected: a test that reads a names line from every header, which would pin prose's shape to enforce a rule only a reader can judge.

**A decision the design records has a requirement.** The unused-directive and test-double decisions are behaviour the configuration holds, so each is a requirement with a scenario instead of a paragraph a later pass can quietly undo.

**The tag table adds the one element and keeps its record.** The header names the release and that `selectedcontent` is added beside it, so the requirement that a copy records what it was crawled from still holds.

## Key files

| Path                                                    | Role                                                      |
| :------------------------------------------------------ | :-------------------------------------------------------- |
| `openspec/specs/architecture/lint-toolchain/spec.md`    | The plugin requirement and the two added                  |
| `openspec/specs/architecture/lint-toolchain/design.md`  | The decisions and the tag table's note                    |
| `.agents/skills/oxlint/references/custom-js-plugins.md` | The gates as questions, with the per-plugin table removed |
| `vite/services/htmlTagNames.ts`                         | The tag table, which gains `selectedcontent`              |
