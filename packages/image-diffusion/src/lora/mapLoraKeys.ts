import type { LoraKeyGroup } from "#src/models/LoraKeyGroup";
import type { LoraKeyMapping } from "#src/models/LoraKeyMapping";
import type { LoraLayer } from "#src/models/LoraLayer";
import type { LoraSlot } from "#src/models/LoraSlot";
import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { DIFFUSION_MODEL_LORA_PREFIX, KOHYA_LORA_PREFIX } from "#src/constants";
import { readLoraKey } from "#src/lora/readLoraKey";
import { readLoraLayer } from "#src/lora/readLoraLayer";
import { LoraKeyRole } from "#src/models/LoraKeyRole";
import { exhaustiveGuard, getOrCreate, InvalidOperationError, Operation } from "@esposter/shared";

// The layers of a LoRA file that fit the model's slots, and the keys left over.
// A file none of whose layers fit is refused: as made for another model when no key names a slot, else as not fitting
export const mapLoraKeys = (file: Map<string, SafetensorsTensor>, slots: readonly LoraSlot[]): LoraKeyMapping => {
  // A slot's base key is its module path with the diffusion_model prefix, or its underscored module name with kohya's
  const baseSlotMap = new Map(
    slots.flatMap((slot): [string, LoraSlot][] => [
      [`${DIFFUSION_MODEL_LORA_PREFIX}${slot.slotName}`, slot],
      [`${KOHYA_LORA_PREFIX}${slot.slotName.replaceAll(".", "_")}`, slot],
    ]),
  );

  const slotNameKeyGroupMap = new Map<string, LoraKeyGroup>();
  for (const key of file.keys()) {
    const loraKey = readLoraKey(key);
    const slot = loraKey && baseSlotMap.get(loraKey.base);
    if (!loraKey || !slot) continue;

    const group = getOrCreate(slotNameKeyGroupMap, slot.slotName, (): LoraKeyGroup => ({ slot }));
    switch (loraKey.role) {
      case LoraKeyRole.Alpha:
        group.alphaKey = key;
        break;
      case LoraKeyRole.Down:
        group.downKey = key;
        break;
      case LoraKeyRole.Up:
        group.upKey = key;
        break;
      default:
        exhaustiveGuard(loraKey.role);
    }
  }

  const layers: LoraLayer[] = [];
  const mappedKeys = new Set<string>();
  for (const group of slotNameKeyGroupMap.values()) {
    const layer = readLoraLayer(file, group);
    if (layer === undefined) continue;

    layers.push(layer);
    for (const key of [group.alphaKey, group.downKey, group.upKey]) if (key !== undefined) mappedKeys.add(key);
  }
  if (layers.length === 0)
    throw new InvalidOperationError(
      Operation.Read,
      mapLoraKeys.name,
      slotNameKeyGroupMap.size === 0
        ? "made for another model: none of its keys maps to a slot"
        : "no layer fits a slot: each is incomplete, over the rank bound, or the wrong shape for its slot",
    );

  return { layers, skipped: [...file.keys()].filter((key) => !mappedKeys.has(key)) };
};
