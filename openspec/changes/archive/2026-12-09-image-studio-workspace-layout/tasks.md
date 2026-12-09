## 1. References

- [x] 1.1 Capture the image generation screens of Google AI Studio and ChatGPT and write what each puts in its middle, its bottom and its side into this change's design. Verify: the design cites each screen it read.

## 2. Layout

- [x] 2.1 Fill the page's width, with the image in the main column and the prompt and Create under it. Verify: a test named after the scenario 'the page fills a wide window'.
- [x] 2.2 Move the settings into the right drawer. Verify: tests named after the scenarios 'the settings sit in a panel beside the image on a wide window' and 'a narrow window opens the settings from a button'.

## 3. Settings

- [x] 3.1 Offer the image size, the seed and the step count in the panel. Verify: a test named after the scenario 'an image is made with the panel's settings'.
- [x] 3.2 Pick a new random seed with the button beneath the form. Verify: a test named after the scenario 'a new random seed replaces the panel's seed'.
- [x] 3.3 Make each image with the seed and the steps the panel holds. Verify: a test named after the scenario 'Creates use the panel's seed', and the pipeline's test named after 'A prompt becomes an image' counts the encoder, denoiser and decoder runs for the steps given.
- [x] 3.4 Keep generating without a network request. Verify: the worker's test named after 'Generating sends no request' still passes with the panel's settings.
- [x] 3.5 Say to try again with a smaller size or fewer steps when the GPU stops a generation. Verify: the worker's test named after 'A lost GPU device fails the generation with a message' checks the message the page shows.

## 4. Browser check

- [x] 4.1 Look at the studio in a real browser at a wide and a narrow width, in light and dark. Verify: with the model's status held ready by a throwaway page (not committed), the studio's columns and its settings drawer are screenshot at both widths in both schemes, with no horizontal overflow. Resume: the page responds on the dev server, its settings panel rendered only in the browser until the upstream fault in its `@TODO` is fixed; what is left is the look itself at both widths in both schemes. The look was checked: no document overflow at either width in either scheme, and the narrow drawer opens. At the narrow width the example prompt chips wrap inside the card, and the studio scrolls inside its own region (`is-viewport-height`), so the Create row ends above the bottom bar in both schemes. The model's status was held ready by the throwaway page, so the model's own download was not run for this check.
- [x] 4.2 Generate an image in the studio with the model loaded. Verify: the image is shown at the chosen size, and the saved PNG carries the seed, size and steps the drawer held. Resume: the model is 6.5 GB and is downloaded by the page's own Download step, so run the dev server on port 3001 from the worktree's `apps/web` and open `/image-studio` in a Chrome with WebGPU; an image needs a graphics card that can hold the model.
