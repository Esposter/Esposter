import type { LoraKeyGroup } from "#src/models/LoraKeyGroup";
import type { LoraLayer } from "#src/models/LoraLayer";
import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { LORA_MAX_RANK } from "#src/constants";
import { takeOne } from "@esposter/shared";

// The layer a group's tensors make for its slot, or undefined when a tensor is missing, its shape is not the slot's,
// Its rank is over LORA_MAX_RANK, or a value is not finite, which would turn the whole image black. Without an alpha
// The layer scales by one, its alpha being its rank
export const getLoraLayer = (file: Map<string, SafetensorsTensor>, group: LoraKeyGroup): LoraLayer | undefined => {
  const { alphaKey, downKey, slot, upKey } = group;
  const down = downKey === undefined ? undefined : file.get(downKey);
  const up = upKey === undefined ? undefined : file.get(upKey);
  if (!down || !up || down.shape.length !== 2 || up.shape.length !== 2) return undefined;

  const rank = takeOne(down.shape, 0);
  const inputDimension = takeOne(down.shape, 1);
  const outputDimension = takeOne(up.shape, 0);
  if (
    rank < 1 ||
    rank > LORA_MAX_RANK ||
    inputDimension !== slot.inputDimension ||
    outputDimension !== slot.outputDimension ||
    takeOne(up.shape, 1) !== rank
  )
    return undefined;

  const alpha = alphaKey === undefined ? rank : (file.get(alphaKey)?.data[0] ?? rank);
  if (!Number.isFinite(alpha) || ![down.data, up.data].every((data) => data.every((value) => Number.isFinite(value))))
    return undefined;

  return { alpha, down: down.data, inputDimension, outputDimension, rank, slotName: slot.slotName, up: up.data };
};
