# One owner for the lint toolchain's gates

## Why

Review 0fabd3dff7c4..524602352d96 (issue #3682) found that the lint-toolchain spec and the oxlint skill disagree about the `error-alert` plugin. The skill permits "the mechanism's own definition sites" as a plugin's list, and the spec's retirement scenario retires every "list of paths or helper names", so read literally the spec retires a plugin the skill keeps. The disagreement is a symptom: the gate is stated in two places, and the spec, which is the one that decides, holds the weaker statement.

Three more things in the toolchain's documents sit beside what they describe instead of being derived from it:

- The skill keeps a table of every plugin and the names it reads. It is a hand-kept roster of the plugin folder, written in the one place a reader would check last, and it is what carried the stale claim.
- The design decides two things no requirement states: an unused disable directive fails the lint, and the type-assertion rule is off for test doubles by one scoped entry.
- The scoped-styles ban's tag table is a copy of an upstream release that predates `selectedcontent`, and the design records the gap as a known hole instead of closing it.

## What Changes

- The plugin requirement states the three lists a plugin may carry (a construct's domain as a scope, a mechanism's own definition sites, a library's vocabulary), so `error-alert` stays and the retirement scenario is limited to lists of the repository's own names.
- The skill's gate bullet points at that requirement and keeps only how the gates are asked. The per-plugin table is deleted: each plugin's header states what it reads, and the oxlintPlugins workspace test already reads the folder for the two links a plugin needs.
- Two requirements state the unused-directive and test-double decisions the design records.
- `selectedcontent` joins the tag table, and the design stops listing the gap.

## Capabilities

Amends `architecture/lint-toolchain`: one requirement modified, two added.

## Out of scope

- `error-alert`'s rule, its override and the alerting guard it enforces.
- A header-format test for the plugins: the names a plugin reads are prose in its header, and a mechanism to check prose is the over-engineering the skill's own gates warn against.
- Replacing the HTML tables with the upstream packages: the tables are two static copies under their MIT notices, and a refresh is a re-crawl.
