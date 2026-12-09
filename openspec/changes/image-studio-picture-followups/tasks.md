## 1. Measure the resident encoder

- [ ] 1.1 Measure the 1024 px card peak with the encoder loaded, on a GPU card, stage by stage: the load, the denoising steps and the decoder's single pass. Record the figures beside the design's 19.68 GiB and 8.25 GiB figures, naming the browser and card. Verify: the generation design's memory table holds the measured peak with the encoder, and the figure is read off a run on a card, not estimated.
- [ ] 1.2 Measure a text-only visitor's resident memory with the encoder downloaded and held, the 0.13 GiB the encoder adds. Verify: the generation design states the measured resident cost for a visitor who never chooses a picture.
- [ ] 1.3 Decide from 1.1 whether the encoder stays with the model. If the peak with the encoder fits the card budget, close this item and write the answer into the generation design; no build follows. Verify: the design names the budget, the measured peak and the decision.

## 2. Lazy encoder, only if 1.3 needs it

- [ ] 2.1 Write the change to the load contract first: a text-only visitor's load holds no encoder, and the first picture loads it. Specify the scenario and its failure path (a picture chosen while the encoder is still loading) in this change's delta before any code. Verify: the delta holds the scenario, and the openspec scenario check passes.
- [ ] 2.2 Load the encoder on the first picture and hold it for the session. Verify: a test named after the scenario written in 2.1, seen failing first.

## 3. Check the picture's orientation in a browser

- [ ] 3.1 Open a JPEG whose EXIF orientation turns it a quarter turn in the picture picker, in Chrome, and check the picture is drawn upright. The studio's worker draws the picture with the browser's default orientation, so this is a person's check: no agent drives a browser here. Verify: the generation design records the browser, the file and the result.

## 4. Run the Python export self-test

- [ ] 4.1 Run the convert self-test, `pnpm -C scripts exec vitest run src/services/imageStudio/convertSelfTest.test.ts`, with uv on PATH. The export's scripts run under uv, which pins their dependencies inline, so no repository or machine venv is needed; on this machine uv sits at `C:/Users/jimmy/.local/bin/uv` and is not on the agent shell's PATH. Verify: the test passes, and its report line reads ok.

## 5. Name the picture start's test

- [ ] 5.1 Task 1.1 of the reference-images change named a test 'an image is made from the visitor's picture', and no test carries that title. The worker test 'the worker draws a picture at the image's size, and the image starts from it' covers the start. Rename that test or add one with the scenario's title, whichever keeps the suite honest. Verify: a test carries the scenario's title, seen failing first if it is new.
