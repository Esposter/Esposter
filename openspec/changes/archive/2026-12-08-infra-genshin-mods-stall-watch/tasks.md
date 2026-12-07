## 1. The switch and its state

- [x] 1.1 Add `stall` to the mod names, the enabled-mods contract, the initial values and the description map, and keep `backgroundWork` in the state contract. Verify: the package's suite passes, including `models/stateContract.test-d.ts`, which holds the enabled-mods keys to the mod names.

## 2. The watch

- [x] 2.1 Record a background launch from the Agent and Bash answers, and drop a command on its task notification. Verify: `claude plugin validate .` in `packages/genshin-mods` passes, and the typecheck shows no new error.
- [x] 2.2 The one timer chain, the check and the prompt, with the prompt sent before a run is marked told. Verify: `claude plugin validate .` passes, and the lint over `packages/genshin-mods/src/services/stall` is clean.
- [x] 2.3 The pure decision: a run is stalled when it is not yet told and silent for the threshold. Verify: `packages/genshin-mods/src/services/stall/checkIsStalled.test.ts` passes.

## 3. The record

- [x] 3.1 Archive this change and write the capability's design as built, with its index row in the Genshin mods README.
- [x] 3.2 Add the one rule line to the throughput skill, and the mod to the plugin's own descriptions.

## 4. Close

- [x] 4.1 Validate the change. Verify: `pnpm exec openspec validate infra-genshin-mods-stall-watch --strict --no-interactive` passes.
