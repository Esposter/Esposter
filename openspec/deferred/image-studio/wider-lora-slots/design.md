# Wider LoRA slots

A denoiser exported with slots wide enough for two common style files, so their matrices sit side by side in a slot and no decomposition runs.

The slots are `LORA_SLOT_RANK` wide, so two files whose ranks sum past it are [truncated](../../../specs/image-studio/lora/design.md), which keeps only the largest components and takes several seconds on the first image.

## Why deferred

- The width is baked into the graph, so changing it means converting the model again and publishing all of it.
- Every generation would pay for the wider matrices, with or without a LoRA. By the arithmetic of the slots' sizes that is under one percent more work, and it has not been measured.

## Revisit when

The model is converted again for any other reason, which pays the conversion and the publish.

## Cheaper interim

The worker keeps the combined matrices, so the wait is paid once per set of files and strengths.
