# Tasks

## 1. Dead entries

- [x] 1.1 Read the census's off-entry probe, plant a violation for each zero-finding entry and delete the entries whose rule fires or whose name is stale, leaving every entry that carries an `@TODO`. Respell each entry a bare name voids. Verify: the census probe holds "An off entry for a rule that never reports" and "An entry voided by a bare rule name". No suite is written for them: each is a one-time deletion, guarded by the planted violation inside it, and a second census run lists neither while the root lint passes.

- [x] 1.2 List the entries that restate what the enabled categories give by comparing the configuration's rules with the rule list the categories alone enable, and delete each. Verify: the census probe holds "An entry that restates what the categories give" and "An entry that departs from the default". No suite is written for them: the comparison is a one-time deletion whose check is the root lint reporting what it did before.

## 2. Native rules

- [x] 2.1 Read the pinned oxlint's rule list against the selector entries, plant the same cases in each pair and compare. Verify: the planted cases hold "A native rule now expresses a ban" and "A native rule that disagrees with the ban". No suite is written for them: the audit is a one-time comparison whose result is the deletion itself, and the selector-ban suites already keep the entries that stay. The agreeing pairs are replaced and the rest stay with the difference recorded in the configuration reference.

## 3. Selectors

- [x] 3.1 Add the subject-type check to the selector-ban suites and anchor each entry it fails. Verify: tests named after the scenarios "A selector with no subject type" and "A selector anchored on a node type", written first and seen failing, then every list suite passes.
- [x] 3.2 Read the timings table and fix the rules with the most calls, by the cost page's cheap text gate and name-before-scope rules. Verify: the calls column falls or the alternating A/B time wins on one machine, for each change kept.

## 4. Plugins

- [ ] 4.1 Re-read each local plugin against the plugin gates, retire any that fails the roster gate to a review rule and merge any pair covering one convention. Verify: the audit holds "A plugin whose exceptions are a list" and "Two plugin rules enforcing one convention". No suite is written for them: a retirement or a merge is a deletion, so each retired or merged plugin's suite and directives are gone, the loader's plugin list is shorter by the same, and the root lint passes.
- [ ] 4.2 Record each verdict in the configuration reference and the plugin page. Verify: the citation tests pass and `pnpm ai:sweep:directives` lists no directive for a retired rule.
