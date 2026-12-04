# Tasks

## 1. The annotation rule

- [x] 1.1 Compile a fixture of initializer kinds in a package built with isolated declarations and record which the compiler demands an annotation for. Verify: the compiler's diagnostics for the fixture list the exempt kinds, run once and the set recorded in the rule's header.
- [x] 1.2 Write the replacement rule with a planted violation and a passing twin per initializer kind, turn the stock rule off, and delete its directives with the fix script. Verify: the annotations plugin suite holds "An annotation isolated declarations requires" in its exported regex, call, template and parameter fixtures and "An annotation nothing requires" in its literal, unexported and `let` fixtures, with the stock rule agreeing on every reported row, and the suite fails with the exemption broken; then a search of the tree finds no `no-inferrable-types` directive.

## 2. Hooks modules and worker messages

- [x] 2.1 Share one constant for the hooks trees between the strict-void-return override and a new function-style override, and delete the function-style directives. Verify: tests named after the scenarios "A function declaration in a hooks module" and "A function declaration outside a hooks module", written first and seen failing.
- [x] 2.2 Write the window-receiver message rule, turn the stock one off and delete its directives. Verify: tests named after the scenarios "A worker posting a message" and "A window posting without a target origin", written first and seen failing.

## 3. The graphics library defect

- [x] 3.1 Re-test the defect against the current type-aware backend. If it is fixed, delete every directive for it. If not, replace them with one scoped entry citing the upstream issue in a plain comment, with no `@TODO`, since upstream closed it as not planned. Verify: a probe run, not a suite, holds "A site of an upstream typing defect" with the entry in place and "An upstream defect that is fixed" with it removed. No suite is written for them: both are facts about the upstream release, which a test of ours would only restate. The census then lists no directive for the rule.

## 4. The long tail

- [x] 4.1 Read the census's ranked reasons and the mock-import cluster, and fix each cluster of two or more directives sharing a reason by the design's ladder. Verify: the census lists no reason repeated across a rule that says the rule misreads the code.
- [x] 4.2 Record each new rule's gate result in its header and the rule notes. Verify: the oxlint skill's rule notes name each replacement, and the citation tests pass.
