## 1. Measure the resident encoder

- [ ] 1.1 Measure the 1024 px card peak with the encoder loaded, on a GPU card, stage by stage: the load, the denoising steps and the decoder's single pass. Record the figures beside the design's 19.68 GiB and 8.25 GiB figures, naming the browser and card. Verify: the generation design's memory table holds the measured peak with the encoder, and the figure is read off a run on a card, not estimated.

  Answer, partly: on the RX 7900 XT (20 GiB) in Chrome 158, the load peaked at 8.47 GiB over a 1.99 GiB idle baseline, and the design's "Sizes and graphics memory" section holds it. The denoising and decoder stage peaks at 1024 px were not read: the generation run was stopped by the harness under low system memory and was not restarted. Blocker: a run of the studio at 1024 px on this card, with the stage windows read from the sampler, which the owner runs. Close the other apps and tabs that use the card first. Start the studio with `pnpm dev` in `apps/web` in Chrome, and read the card's dedicated memory the way the archived anime-model measurement did (`openspec/changes/archive/2026-12-09-image-studio-anime-model/design.md`, the decoder section): one reading a second, with the idle baseline read first. The model's load peak should sit near the 8.47 GiB above.

  Then choose a picture, so the encoder runs, keep the defaults (Detailed, thirty steps, guidance 5) and generate. Read the peak of each window: the denoising steps from the first step to the thirtieth, and the decode from the last step until the image appears. The decode should hold the overall peak. The archived measurement read 18.11 GiB for the denoising steps and 19.68 GiB for the decode with three sessions, so with the encoder's 0.13 GiB the projection is about 18.24 GiB and 19.81 GiB. That projection is not the figure this item asks for; the run is. Report the three peaks, with the browser version and the card, to the session. A decode peak of 20 GiB or under closes 1.3 with the figures written into the generation design and no build follows; above 20 GiB, 2.1 and 2.2 are the build.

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

  Blocked on the owner's check. The premise holds in code: `toPicturePixels.ts` calls `createImageBitmap(file)` with no `imageOrientation` option, so the result follows Chrome's default. The check uses a JPEG whose EXIF orientation is 6 or 8, a portrait phone photo. Open any page in Chrome (`about:blank` works) and its DevTools console, paste the snippet below, then click the file input it adds and choose the JPEG. The snippet runs the same `createImageBitmap(file)` call the worker makes, beside the image element's decode of the same file.

  ```js
  const picker = document.createElement("input");
  picker.type = "file";
  picker.accept = "image/jpeg";
  document.body.append(picker);
  const topCentre = (source, width, height) => {
    const context = new OffscreenCanvas(width, height).getContext("2d");
    context.drawImage(source, 0, 0, width, height);
    return [...context.getImageData(Math.floor(width / 2), 2, 1, 1).data].slice(0, 3);
  };
  picker.onchange = async () => {
    const file = picker.files[0];
    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();
    const bitmap = await createImageBitmap(file);
    console.log("img", img.naturalWidth, img.naturalHeight, topCentre(img, img.naturalWidth, img.naturalHeight));
    console.log("bitmap", bitmap.width, bitmap.height, topCentre(bitmap, bitmap.width, bitmap.height));
  };
  ```

  The owner should see two lines with the same width and height, taller than wide, and the same colour at the top centre. With a fixture picture that is 300 by 400 with a red top band when upright, both read `300 400` and red. If the bitmap line reads wider than tall, or its top colour differs from the image line's, the worker draws the picture sideways or flipped; the session then sets the option in `toPicturePixels.ts` in its own commit. If the image line reads wider than tall, the element ignored the orientation too, so the check is void and another file is used. Record the browser version, the file and the result in the generation design.

## 4. Run the Python export self-test

- [x] 4.1 Run the convert self-test, `pnpm -C scripts exec vitest run src/services/imageStudio/convertSelfTest.test.ts`, with uv on PATH. The export's scripts run under uv, which pins their dependencies inline, so no repository or machine venv is needed; uv may live in a folder the agent shell's PATH does not include, so that folder is put on PATH for the run. Verify: the test passes, and its report line reads ok.

  Answer: run with uv prefixed on PATH and a scratch uv cache, the test passed as one test, not skipped (the test skips without uv, so the skip is not a pass). Its assertion is `report.ok` true, which is the report line's `ok`.

## 5. Name the picture start's test

- [x] 5.1 Task 1.1 of the reference-images change named a test 'an image is made from the visitor's picture'. `packages/image-diffusion/src/pipeline/generateImage.test.ts` carries that title, so no test was renamed or added: it asserts the picture's encoder input and the text-only start beside it, and it fails with the picture ignored. Verify: a test carries the scenario's title, seen failing first if it is new.

  Answer: the title is carried by the existing test of that name in `packages/image-diffusion/src/pipeline/generateImage.test.ts`, which was not new, so no red-first run is owed for it. The claim that it fails with the picture ignored was run: with the pipeline's starting step forced to zero, the test failed (1 failed, 10 passed in the file), and the file was restored from a copy and its diff read empty.
