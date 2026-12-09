# The refused cache write

Record for task 1.1: why a model download's last cache writes can be refused, what was measured, and what the download does about it.

## Cause

Not reproduced. The refusal was seen once, in one scratch profile, and the second Download in that profile stored the rest with no new error, so it was transient. Nothing measured here shows which browser limit refused the 16,775,424-byte write.

## What was measured

Every run wrote the lock's 486 objects (6.09 GiB) through the download's read-then-put path, with six writes in flight as the download runs, into a fresh profile that was not persistent. The profile was deleted after each run.

| Run                                                              | Stored | Result                               |
| ---------------------------------------------------------------- | ------ | ------------------------------------ |
| Headless Chrome, 64 KiB chunks from a local server               | 486    | no refusal, origin usage 6.5 GB      |
| Headless Edge, 16 KiB chunks from a local server                 | 486    | no refusal                           |
| Headless Chrome, 16 KiB chunks, origin pre-filled with 3.5 GiB   | 486    | no refusal, origin usage 9.6 GiB     |
| Image Studio page on the dev server, headed Chrome, real network | 486    | no refusal, no console or page error |

The reported quota was exactly the origin's usage plus 10 GiB in every run, so the estimate never shows a limit. While the app downloads, the browser holds a model's bytes three times: the Cache Storage entries, the HTTP cache's copy of each response, and the blob data built from the chunks. The blob data is the copy the browser bounds on disk, and it was not measured at its peak.

## Ruled out

- The quota estimate: the origin's usage stayed far below the reported quota.
- Free disk: the drive held 103 GB free.
- The size of one object: 16 MB objects were stored in every run.
- Six writes in flight: every run had six.
- An origin already holding 9.6 GiB: the pre-filled run stored every object.

## Fix

The download now reads the cache back against the lock once the downloads end. A file the browser accepted but does not keep fails the preload before anything is held, and the page says how many of the model's files are missing. A retry plans only those files, as it did before. The retry timing is unchanged: a longer wait for refused writes was not added, since nothing measured shows that waiting would help.

## Key files

| File                                                                  | Role                                                       |
| --------------------------------------------------------------------- | ---------------------------------------------------------- |
| `packages/hosted-assets/src/internal/services/preloadHostedAssets.ts` | reads the cache back against the lock before holding a set |
| `apps/web/app/composables/imageStudio/useImageStudioModel.ts`         | the failure text names the missing count                   |
