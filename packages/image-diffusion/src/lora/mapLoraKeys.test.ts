import { LORA_MAX_RANK } from "#src/constants";
import { DENOISER_DOWN, DENOISER_UP, SLOTS } from "#src/lora/constants.test";
import { createTensor } from "#src/lora/createTensor.test";
import { mapLoraKeys } from "#src/lora/mapLoraKeys";
import { describe, expect, test } from "vitest";

describe(mapLoraKeys, () => {
  const TEXT_ENCODER_DOWN = "lora_te_text_model_encoder_layers_0_self_attn_q_proj.lora_down.weight";
  const TEXT_ENCODER_UP = "lora_te_text_model_encoder_layers_0_self_attn_q_proj.lora_up.weight";

  test("a text-encoder LoRA's keys are reported as skipped", () => {
    expect.hasAssertions();

    const file = new Map([
      [DENOISER_DOWN, createTensor([1, 2], [1, 0])],
      [DENOISER_UP, createTensor([2, 1], [1, 0])],
      [TEXT_ENCODER_DOWN, createTensor([1, 2], [0, 1])],
      [TEXT_ENCODER_UP, createTensor([2, 1], [0, 1])],
    ]);

    expect(mapLoraKeys(file, SLOTS)).toStrictEqual({
      layers: [
        {
          alpha: 1,
          down: Float32Array.of(1, 0),
          inputDimension: 2,
          outputDimension: 2,
          rank: 1,
          slotName: "layers.0.attention.to_q",
          up: Float32Array.of(1, 0),
        },
      ],
      skipped: [TEXT_ENCODER_DOWN, TEXT_ENCODER_UP],
    });
  });

  test("a LoRA for another model is refused", () => {
    expect.hasAssertions();

    const file = new Map([
      ["diffusion_model.layers.9.attention.to_q.lora_A.weight", createTensor([1, 2], [1, 0])],
      ["diffusion_model.layers.9.attention.to_q.lora_B.weight", createTensor([2, 1], [1, 0])],
    ]);

    expect(() => mapLoraKeys(file, SLOTS)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: mapLoraKeys, made for another model: none of its keys maps to a slot]`,
    );
  });

  test("a LoRA layer over the rank bound is refused", () => {
    expect.hasAssertions();

    const rank = LORA_MAX_RANK + 1;
    const overBoundDown = "diffusion_model.layers.1.attention.to_q.lora_A.weight";
    const overBoundUp = "diffusion_model.layers.1.attention.to_q.lora_B.weight";
    const slots = [...SLOTS, { inputDimension: 2, outputDimension: 2, slotName: "layers.1.attention.to_q" }];

    expect(
      mapLoraKeys(
        new Map([
          [DENOISER_DOWN, createTensor([1, 2], [1, 0])],
          [DENOISER_UP, createTensor([2, 1], [1, 0])],
          [overBoundDown, { data: new Float32Array(rank * 2), shape: [rank, 2] }],
          [overBoundUp, { data: new Float32Array(2 * rank), shape: [2, rank] }],
        ]),
        slots,
      ),
    ).toStrictEqual({
      layers: [
        {
          alpha: 1,
          down: Float32Array.of(1, 0),
          inputDimension: 2,
          outputDimension: 2,
          rank: 1,
          slotName: "layers.0.attention.to_q",
          up: Float32Array.of(1, 0),
        },
      ],
      skipped: [overBoundDown, overBoundUp],
    });

    const file = new Map([
      [DENOISER_DOWN, { data: new Float32Array(rank * 2), shape: [rank, 2] }],
      [DENOISER_UP, { data: new Float32Array(2 * rank), shape: [2, rank] }],
    ]);

    expect(() => mapLoraKeys(file, SLOTS)).toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: mapLoraKeys, no layer fits a slot: each is incomplete, over the rank bound, or the wrong shape for its slot]`,
    );
  });

  test("a layer with a weight that is not finite is skipped", () => {
    expect.hasAssertions();

    const brokenDown = "diffusion_model.layers.1.attention.to_q.lora_A.weight";
    const brokenUp = "diffusion_model.layers.1.attention.to_q.lora_B.weight";
    const slots = [...SLOTS, { inputDimension: 2, outputDimension: 2, slotName: "layers.1.attention.to_q" }];
    const { skipped } = mapLoraKeys(
      new Map([
        [DENOISER_DOWN, createTensor([1, 2], [1, 0])],
        [DENOISER_UP, createTensor([2, 1], [1, 0])],
        [brokenDown, createTensor([1, 2], [1, 0])],
        [brokenUp, createTensor([2, 1], [Number.NaN, 0])],
      ]),
      slots,
    );

    expect(skipped).toStrictEqual([brokenDown, brokenUp]);
  });
});
