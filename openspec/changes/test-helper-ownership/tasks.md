# Tasks

- [ ] Decide which package owns `setupTemporaryDirectory`, against the two options in the proposal, and write the decision with the alternative rejected in `design.md`. **Verify:** `design.md` names one owner and the reason the other option lost, and the decision stays consistent with `packages/nuxt-security-module`'s standalone publishing.
- [ ] Apply the decision: delete or share the duplicate copy, and resolve both `describe.todo("setupTemporaryDirectory")` placeholders. **Verify:** `grep -rn "setupTemporaryDirectory" packages` finds one definition or the kept pair the design names, and `pnpm test packages/configuration/src/services --run` from `packages/configuration` passes.
