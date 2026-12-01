# Tasks

## 1. The census

- [x] 1.1 Build the disposable copy: export the committed tree, neutralise the directive keywords, make the existing dependency folders reachable, lint it with the repository's configuration in machine-readable form and delete it on exit. Prove it first on one package. Verify: tests named after the scenarios "A suppressed finding is attributed to its rule", "The working tree is never edited", "A copy that cannot lint produces no counts" and "The report names the commit it read", written first and seen failing.
- [x] 1.2 Read every comment through a parser and group directives by rule and scope. Verify: tests named after the scenarios "Counting the directives of one rule", "A directive naming no rule" and "A directive quoted inside a fixture is not counted", written first and seen failing.
- [x] 1.3 Attribute each selector-ban finding to its list and entry through its message. Verify: a test named after the scenario "A selector ban finding is attributed to its entry", written first and seen failing, and a test named after "A selector ban with no findings".
- [x] 1.4 Rank the repeated reasons with whitespace collapsed. Verify: tests named after the scenarios "A reason repeated across files" and "A reason that differs only in line wrapping", written first and seen failing.
- [x] 1.5 Probe every `off` entry on the copy. Verify: tests named after the scenarios "An off rule that would report" and "An off rule that would report nothing", written first and seen failing.
- [x] 1.6 Wire `pnpm ai:sweep:directives` at the root and in `scripts`, list it in the package-scripts skill, and run it once over the repository. Verify: the command exits zero and prints the four sections, and the `package-scripts` skill's catalogue lists it.
