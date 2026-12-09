## 1. Check the first route

- [x] 1.1 Read Neta Lumina's licence and its text encoder's terms from their own pages, and write the answer into this change's design. Verify: the design cites both.
- [x] 1.2 Run it once in a browser and record its download size, memory and seconds per image beside the current model's. Verify: the figures are in the design.

## 2. Build the chosen route

- [x] 2.1 The owner picks a route, and the studio's model is converted, hosted and wired for it. Verify: a test named after the scenario 'an image is made by the anime model'.

## 3. Measure the sampler's own schedule

- [x] 3.1 `scripts/src/imageStudio/convert/measure.py` carries its own copy of `getLinearQuadraticSigmas`, so the timesteps the reference is measured at can drift from the ones the sampler uses. Choose between a shared schedule fixture both sides read and a parity test across TypeScript and Python, then make the measurement read the sampler's schedule. Verify: changing the TypeScript schedule fails a check until the Python side agrees.

## 4. Peak memory at 1024 px

- [x] 4.1 Find which stage peaks at 1024 px: the load, or the denoiser or the decoder within a generation. If it is the decoder, decode in tiles, the established technique for a decoder whose single pass is larger than the card can hold. Verify: the design names the stage that holds the 1024 px peak with its measured figure, and when that stage is the decoder, a tiled decode's 1024 px card peak is measured against the 19.5 GiB in the design's memory table. Answer: the decoder's single pass peaks at 1024 px, at 19.68 GiB against the denoising steps' 18.11 GiB and the load's 8.25 GiB. The tiled decode held its window to 11.63 GiB, but its overall peak was 19.67 GiB, so it was not landed (design, "The decoder holds the 1024 px peak").
