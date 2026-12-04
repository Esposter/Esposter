# Tasks

- [ ] 1. Decide between option A (the lint-toolchain spec gains a definition-site exemption) and option B (the oxlint skill's claim is reverted and `error-alert` is retired), as `design.md` sets out. The recommendation is A.
- [ ] 2. Apply the chosen option in the same change: under A, amend the lint-toolchain requirement and its scenario and delete nothing; under B, delete the plugin, its suite, its override and its loader entry, and move the rule to the error-handling skill.
- [ ] 3. Make the oxlint skill's table and gate prose match the chosen option, and run `pnpm exec openspec validate architecture-lint-definition-sites --strict --no-interactive`.
