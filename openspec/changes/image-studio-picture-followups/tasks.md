## 1. Measure the resident encoder

- [ ] 1.1 Measure the 1024 px card peak with the encoder loaded, on a GPU card, stage by stage: the load, the denoising steps and the decoder's single pass. Record the figures beside the design's 19.68 GiB and 8.25 GiB figures, naming the browser and card. Verify: the generation design's memory table holds the measured peak with the encoder, and the figure is read off a run on a card, not estimated.

  Answer, partly: on the RX 7900 XT (20 GiB) in Chrome 158, the load peaked at 8.47 GiB over a 1.99 GiB idle baseline, and the design's "Sizes and graphics memory" section holds it. The denoising and decoder stage peaks at 1024 px were not read: the generation run was stopped by the harness under low system memory and was not restarted. Blocker: a run of the studio at 1024 px on this card, with the stage windows read from the sampler, which the owner asks for.

- [x] 1.2 Measure a text-only visitor's resident memory with the encoder downloaded and held, the 0.13 GiB the encoder adds. Verify: the generation design states the measured resident cost for a visitor who never chooses a picture.

  Answer: the model held with no picture or generation reads 8.45 GiB on the card, 6.46 GiB above the 1.99 GiB idle baseline, which the design states. The 0.13 GiB the encoder adds is not isolated by a run without the encoder; the load's difference from the archived figure is 0.13 GiB, consistent with it.

- [ ] 1.3 Decide from 1.1 whether the encoder stays with the model. If the peak with the encoder fits the card budget, close this item and write the answer into the generation design; no build follows. Verify: the design names the budget, the measured peak and the decision.

  Blocked on 1.1: the peak with the encoder is unread, so no decision is taken. The budget is `DETAILED_IMAGE_GRAPHICS_MEMORY_GB`, 20 GiB.

## 2. Lazy encoder, only if 1.3 needs it

This section waits on 1.3 and is not started. The conditional build moves to `openspec/rejected/` only if 1.3 closes the item with the peak inside the budget.

- [ ] 2.1 Write the change to the load contract first: a text-only visitor's load holds no encoder, and the first picture loads it. Specify the scenario and its failure path (a picture chosen while the encoder is still loading) in this change's delta before any code. Verify: the delta holds the scenario, and the openspec scenario check passes.
- [ ] 2.2 Load the encoder on the first picture and hold it for the session. Verify: a test named after the scenario written in 2.1, seen failing first.

## 3. Check the picture's orientation in a browser

- [ ] 3.1 Open a JPEG whose EXIF orientation turns it a quarter turn in the picture picker, in Chrome, and check the picture is drawn upright. The studio's worker draws the picture with the browser's default orientation, so this is a person's check: no agent drives a browser here. Verify: the generation design records the browser, the file and the result.

  Blocked on the owner's eyes: the check needs a person to open the JPEG in Chrome's picture picker and report whether it is drawn upright. The premise holds in code: `toPicturePixels.ts` calls `createImageBitmap(file)` with no `imageOrientation` option, so the result follows Chrome's default.

## 4. Run the Python export self-test

- [x] 4.1 Run the convert self-test, `pnpm -C scripts exec vitest run src/services/imageStudio/convertSelfTest.test.ts`, with uv on PATH. The export's scripts run under uv, which pins their dependencies inline, so no repository or machine venv is needed; uv may live in a folder the agent shell's PATH does not include, so that folder is put on PATH for the run. Verify: the test passes, and its report line reads ok.

  Answer: run with uv prefixed on PATH and a scratch uv cache, the test passed as one test, not skipped (the test skips without uv, so the skip is not a pass). Its assertion is `report.ok` true, which is the report line's `ok`.

## 5. Name the picture start's test

- [x] 5.1 Task 1.1 of the reference-images change named a test 'an image is made from the visitor's picture'. `packages/image-diffusion/src/pipeline/generateImage.test.ts` carries that title, so no test was renamed or added: it asserts the picture's encoder input and the text-only start beside it, and it fails with the picture ignored. Verify: a test carries the scenario's title, seen failing first if it is new.

  Answer: the title is carried by the existing test of that name in `packages/image-diffusion/src/pipeline/generateImage.test.ts`, which was not new, so no red-first run is owed for it. The claim that it fails with the picture ignored was run: with the pipeline's starting step forced to zero, the test failed (1 failed, 10 passed in the file), and the file was restored from a copy and its diff read empty.
