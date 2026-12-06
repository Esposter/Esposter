# Tasks

- [x] 1. Write the plugin gate once in the spec, with the three permitted lists and a scenario for the definition-site exemption. Verify: `openspec validate architecture-lint-definition-sites --strict` passes with the modified requirement.
- [x] 2. Point the oxlint skill's gate bullet at the requirement and delete the per-plugin table. Verify: a search of the skill and the specs finds no row naming a plugin's source of names.
- [x] 3. Add the unused-directive and test-double requirements. Verify: they validate, and `oxlint.config.ts` holds `reportUnusedDisableDirectives` and the test-double override they describe.
- [x] 4. Add `selectedcontent` to the tag table and drop the known gap from the design. Verify: the table lists it in order and a search of the specs finds no record of the gap.
