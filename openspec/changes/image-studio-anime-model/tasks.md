## 1. Check the first route

- [ ] 1.1 Read Neta Lumina's licence and its text encoder's terms from their own pages, and write the answer into this change's design. Verify: the design cites both.
- [ ] 1.2 Run it once in a browser and record its download size, memory and seconds per image beside the current model's. Verify: the figures are in the design.

## 2. Build the chosen route

- [ ] 2.1 The owner picks a route, and the studio's model is converted, hosted and wired for it. Verify: a test named after the scenario 'an image is made by the anime model'.

## Progress when the session stopped

Proven:

- The full-size denoiser exports from the released checkpoint in fp32, with dynamic height, width and prompt length. Against PyTorch at 256 px its largest relative difference is 8.4e-7.
- The decoder (the FLUX.1-schnell autoencoder) exports at full size in fp32. It is not yet measured.
- The text encoder (Gemma 2 2B) first exported 1.06 away from PyTorch. The cause: Gemma 2 scales its embedding output by the square root of the width inside the embedding module, and the chunked lookup dropped that scale. The chunked embedding now takes the scale, and the converter's self-test, which was red on the old code, passes.
- The full-size text encoder was re-exported with the fix. Its PyTorch comparison did not complete before the session stopped.

Not done: the quantised builds, the measurement of the text encoder and the quantised graphs against the reference, the browser gate, the TypeScript converter (it still passes the old snapshot arguments to the Python steps), the replacement of Z-Image, and any publish for this model.

The unfinished converter code, the text encoder fix among it, is not on the queue: it is on the local branch `wip/neta-lumina`, which the next steps start from.

Next steps, from the worktree root:

1. Download the Neta Lumina checkpoints (Unet, Text Encoder, VAE), the Lumina-Image-2.0 text encoder config, tokenizer and VAE config, and the FLUX.1-schnell autoencoder weights, into a folder outside the repository.
2. Export with `scripts/src/imageStudio/convert/exportDenoiser.py`, `exportTextEncoder.py` (`--cap-bytes 16777216`) and `exportDecoder.py`.
3. Run `measure.py text-reference`, then `denoiser-reference`, then `build` on the fp32 graphs. The text encoder must measure well under the 0.03 bar.
4. Quantise each width in `BUILD_BITS` with `quantize.py` and shard the decoder with `shardOnnxData.py`, then `measure.py build` on each. Select the smallest under `MAX_RELATIVE_DIFFERENCE`.
5. Rewire the TypeScript converter to the Python CLI arguments, then run the browser gate on 1024 by 1024 images.
6. If the gate passes, replace Z-Image, publish with a dry run first, and sweep the image-studio specs and the image-diffusion README.
