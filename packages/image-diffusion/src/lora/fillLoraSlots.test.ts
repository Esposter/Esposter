import { LORA_SLOT_RANK } from "#src/constants";
import { createTensor } from "#src/lora/createTensor.test";
import { fillLoraSlots } from "#src/lora/fillLoraSlots";
import { mapLoraKeys } from "#src/lora/mapLoraKeys";
import { readSlotChange } from "#src/lora/readSlotChange.test";
import { describe, expect, test } from "vitest";

describe(fillLoraSlots, () => {
  const SLOTS = [{ inputDimension: 2, outputDimension: 2, slotName: "layers.0.attention.to_q" }];
  const KOHYA_DOWN = "lora_unet_layers_0_attention_to_q.lora_down.weight";
  const KOHYA_UP = "lora_unet_layers_0_attention_to_q.lora_up.weight";
  const DENOISER_DOWN = "diffusion_model.layers.0.attention.to_q.lora_A.weight";
  const DENOISER_UP = "diffusion_model.layers.0.attention.to_q.lora_B.weight";

  test("a LoRA fills the model's slots at its strength", () => {
    expect.hasAssertions();

    const { layers } = mapLoraKeys(
      new Map([
        [KOHYA_DOWN, createTensor([1, 2], [1, 0])],
        [KOHYA_UP, createTensor([2, 1], [1, 0])],
      ]),
      SLOTS,
    );

    const down = new Float32Array(LORA_SLOT_RANK * 2);
    down.set([1, 0]);
    const up = new Float32Array(2 * LORA_SLOT_RANK);
    up.set([1]);
    expect(fillLoraSlots([{ layers, strength: 0.5 }])).toStrictEqual([
      { down, scale: 0.5, slotName: "layers.0.attention.to_q", up },
    ]);
  });

  test("two LoRAs apply together", () => {
    expect.hasAssertions();

    const first = mapLoraKeys(
      new Map([
        [KOHYA_DOWN, createTensor([1, 2], [1, 0])],
        [KOHYA_UP, createTensor([2, 1], [1, 0])],
      ]),
      SLOTS,
    ).layers;
    const second = mapLoraKeys(
      new Map([
        [DENOISER_DOWN, createTensor([1, 2], [0, 1])],
        [DENOISER_UP, createTensor([2, 1], [0, 1])],
      ]),
      SLOTS,
    ).layers;

    const fills = fillLoraSlots([
      { layers: first, strength: 1 },
      { layers: second, strength: 0.5 },
    ]);

    expect(fills.map((fill) => readSlotChange(fill, LORA_SLOT_RANK))).toStrictEqual([[1, 0, 0, 0.5]]);
  });
});
