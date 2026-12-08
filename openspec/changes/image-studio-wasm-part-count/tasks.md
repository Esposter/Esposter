# Tasks

## 1. Decide

- [x] 1.1 The owner chooses between recording the part count in the lock and a shared constant, and says which in the proposal. Verify: the proposal's Decision names the option chosen.

## 2. Apply the choice

- [x] 2.1 Name each part with its index and the count (`<name>.part<n>of<total>.wasm`) in `scripts/src/services/imageStudio/constants.ts`, and regenerate `apps/web/shared/generated/hostedAssets/imageStudioLock.json` from the parts. Verify: the scenario 'The page refuses a partial runtime' is written as a test in `apps/web/app/services/imageStudio/readImageStudioSessionFiles.test.ts` and holds.
- [x] 2.2 Restore the completeness check in `apps/web/app/services/imageStudio/readImageStudioSessionFiles.ts` against that count, so a lock naming fewer parts returns undefined. Verify: the scenario 'The page refuses a partial runtime' passes with the check in place.
- [x] 2.3 Update `openspec/specs/image-studio/models/design.md` ("The runtime's wasm") to state the count's source. Verify: the design names where the count lives.
