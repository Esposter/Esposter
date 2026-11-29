import { LORA_SLOT_RANK } from "#src/constants";
import { DENOISER_DOWN, DENOISER_UP, KOHYA_FILE, SLOTS } from "#src/lora/constants.test";
import { createTensor } from "#src/lora/createTensor.test";
import { fillLoraSlots } from "#src/lora/fillLoraSlots";
import { mapLoraKeys } from "#src/lora/mapLoraKeys";
import { readSlotChange } from "#src/lora/readSlotChange.test";
import { describe, expect, test } from "vitest";

describe(fillLoraSlots, () => {
  test("a LoRA fills the model's slots at its strength", () => {
    expect.hasAssertions();

    const { layers } = mapLoraKeys(KOHYA_FILE, SLOTS);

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

    const first = mapLoraKeys(KOHYA_FILE, SLOTS).layers;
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
