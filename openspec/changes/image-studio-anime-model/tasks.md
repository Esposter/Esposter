## 1. Check the first route

- [x] 1.1 Read Neta Lumina's licence and its text encoder's terms from their own pages, and write the answer into this change's design. Verify: the design cites both.
- [x] 1.2 Run it once in a browser and record its download size, memory and seconds per image beside the current model's. Verify: the figures are in the design.

## 2. Build the chosen route

- [x] 2.1 The owner picks a route, and the studio's model is converted, hosted and wired for it. Verify: a test named after the scenario 'an image is made by the anime model'.

## 3. Measure the sampler's own schedule

- [ ] 3.1 `scripts/src/imageStudio/convert/measure.py` carries its own copy of `getLinearQuadraticSigmas`, so the timesteps the reference is measured at can drift from the ones the sampler uses. Choose between a shared schedule fixture both sides read and a parity test across TypeScript and Python, then make the measurement read the sampler's schedule. Verify: changing the TypeScript schedule fails a check until the Python side agrees.

## 4. Peak memory at 1024 px

- [ ] 4.1 Find which stage peaks at 1024 px: the load, or the denoiser or the decoder within a generation. If it is the decoder, decode in tiles, the established technique for a decoder whose single pass is larger than the card can hold. Verify: the design names the stage that holds the 1024 px peak with its measured figure, and when that stage is the decoder, a tiled decode's 1024 px card peak is measured against the 19.5 GiB in the design's memory table.

## Open

1.2 has its download size, seconds per image and the int8 build's peak memory in the design. The replaced build's peak memory was never measured, so the design's table has no comparison column.

Known, not fixed here:

- A publish reads each file again when it stores it, so a file edited between its hash and its store fails the read back before the lock is committed, rather than publishing other bytes.
- A prompt with its system prefix over 256 tokens is cut at `MAX_PROMPT_TOKENS`, so the end of a long prompt is lost without a warning.
