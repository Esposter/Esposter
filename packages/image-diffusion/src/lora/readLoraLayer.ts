import type { LoraKeyGroup } from "#src/models/LoraKeyGroup";
import type { LoraLayer } from "#src/models/LoraLayer";
import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { takeOne } from "@esposter/shared";

// The layer a group's tensors make for its slot, or undefined when a tensor is missing or its shape is not the slot's
// Without an alpha the layer scales by one, its alpha being its rank
export const readLoraLayer = (file: Map<string, SafetensorsTensor>, group: LoraKeyGroup): LoraLayer | undefined => {
  const { alphaKey, downKey, slot, upKey } = group;
  const down = downKey === undefined ? undefined : file.get(downKey);
  const up = upKey === undefined ? undefined : file.get(upKey);
  if (!down || !up || down.shape.length !== 2 || up.shape.length !== 2) return undefined;

  const rank = takeOne(down.shape, 0);
  const inputDimension = takeOne(down.shape, 1);
  const outputDimension = takeOne(up.shape, 0);
  if (
    rank < 1 ||
    inputDimension !== slot.inputDimension ||
    outputDimension !== slot.outputDimension ||
    takeOne(up.shape, 1) !== rank
  )
    return undefined;

  const alpha = alphaKey === undefined ? rank : (file.get(alphaKey)?.data[0] ?? rank);
  return { alpha, down: down.data, inputDimension, outputDimension, rank, slotName: slot.slotName, up: up.data };
};
