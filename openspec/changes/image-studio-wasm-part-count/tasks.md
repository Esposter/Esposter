# Tasks

## 1. Decide

- [ ] 1.1 The owner chooses between recording the part count in the lock and a shared constant, and says which in the proposal.

## 2. Apply the choice

- [ ] 2.1 Write the count into the lock from the converter in `scripts/src/services/imageStudio` and regenerate `apps/web/shared/generated/hostedAssets/imageStudioLock.json`. Verify: the scenario 'The page refuses a partial runtime' is written as a test in `apps/web/app/services/imageStudio/readImageStudioSessionFiles.test.ts` and holds.
- [ ] 2.2 Restore the completeness check in `apps/web/app/services/imageStudio/readImageStudioSessionFiles.ts` against that count, so a lock naming fewer parts returns undefined. Verify: the scenario 'The page refuses a partial runtime' passes with the check in place.
- [ ] 2.3 Update `openspec/specs/image-studio/models/design.md` ("The runtime's wasm") to state the count's source. Verify: the design names where the count lives.
