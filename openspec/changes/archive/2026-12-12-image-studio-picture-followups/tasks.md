## 1. Measure the resident encoder

- [x] 1.1 Measure the 1024 px card peak with the encoder loaded, on a GPU card, stage by stage: the load, the denoising steps and the decoder's single pass. Record the figures beside the design's 19.68 GiB and 8.25 GiB figures, naming the browser and card. Verify: the generation design's memory table holds the measured peak with the encoder, and the figure is read off a run on a card, not estimated.

  Answer: on the RX 7900 XT (20 GiB) in Chrome 159.0.8154.58, Detailed, guidance 5, the default picture strength (0.6), which runs five of the thirty scheduled steps: the browser open with no model reads 2.85 GiB; the load peaks at 8.91 GiB; the five denoising steps peak at 19.45 GiB; the decoder's single pass peaks at 19.59 GiB, the run's overall peak. The encoder's run lasts under the counter's sampling interval, so its own peak is not separated. The counters were read about every 1.7 seconds, not once a second, so a peak between two readings can be higher than read; the decode's margin under 20 GiB is 0.41 GiB. The figures are written into the generation design's "Sizes and graphics memory" section.

- [x] 1.2 Measure a text-only visitor's resident memory with the encoder downloaded and held, the 0.13 GiB the encoder adds. Verify: the generation design states the measured resident cost for a visitor who never chooses a picture.

  Answer: the model held with no picture or generation reads 8.45 GiB on the card, 6.46 GiB above the 1.99 GiB idle baseline, which the design states. The 0.13 GiB the encoder adds is not isolated by a run without the encoder; the load's difference from the archived figure is 0.13 GiB, consistent with it.

- [x] 1.3 Decide from 1.1 whether the encoder stays with the model. If the peak with the encoder fits the card budget, close this item and write the answer into the generation design; no build follows. Verify: the design names the budget, the measured peak and the decision.

  Answer: the decode peak with the encoder is 19.59 GiB, within the 20 GiB budget `DETAILED_IMAGE_GRAPHICS_MEMORY_GB`. The encoder stays with the model, the generation design names the budget, the peak and this decision, and no build follows. The lazy encoder is rejected in `openspec/rejected/image-studio/lazy-encoder/design.md`.

## 3. Check the picture's orientation in a browser

- [x] 3.1 Open a JPEG whose EXIF orientation turns it a quarter turn, in Chrome, and check the picture is drawn upright. Verify: the generation design records the browser, the file and the result.

  Answer: upright. The check ran in the installed Chrome 159, reading `createImageBitmap(file)` beside the image element's decode of the same orientation-6 JPEG: both 300 by 400 with the same top colour. The generation design holds it.

## 4. Run the Python export self-test

- [x] 4.1 Run the convert self-test, `pnpm -C scripts exec vitest run src/services/imageStudio/convertSelfTest.test.ts`, with uv on PATH. The export's scripts run under uv, which pins their dependencies inline, so no repository or machine venv is needed; uv may live in a folder the agent shell's PATH does not include, so that folder is put on PATH for the run. Verify: the test passes, and its report line reads ok.

  Answer: run with uv prefixed on PATH and a scratch uv cache, the test passed as one test, not skipped (the test skips without uv, so the skip is not a pass). Its assertion is `report.ok` true, which is the report line's `ok`.

## 5. Name the picture start's test

- [x] 5.1 Task 1.1 of the reference-images change named a test 'an image is made from the visitor's picture'. `packages/image-diffusion/src/pipeline/generateImage.test.ts` carries that title, so no test was renamed or added: it asserts the picture's encoder input and the text-only start beside it, and it fails with the picture ignored. Verify: a test carries the scenario's title, seen failing first if it is new.

  Answer: the title is carried by the existing test of that name in `packages/image-diffusion/src/pipeline/generateImage.test.ts`, which was not new, so no red-first run is owed for it. The claim that it fails with the picture ignored was run: with the pipeline's starting step forced to zero, the test failed (1 failed, 10 passed in the file), and the file was restored from a copy and its diff read empty.
