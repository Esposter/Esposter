import type { ImageStudioLoraFeeds } from "#src/models/imageStudio/ImageStudioLoraFeeds";
import type { LoraSlot, LoraSlotFill } from "image-diffusion";

import { getLoraFeedNames } from "#src/services/imageStudio/worker/getLoraFeedNames";
import { getOrCreate } from "@esposter/shared";
import { LORA_SLOT_RANK } from "image-diffusion";
import { Tensor } from "onnxruntime-web/webgpu";

const toTensor = (buffer: GPUBuffer, dims: number[]) => Tensor.fromGpuBuffer(buffer, { dataType: "float32", dims });
// Every slot of the denoiser as its feeds, each matrix at the slot's dimensions and at the rank every slot is exported.
// They are uploaded to the card once: the denoiser takes them at every step, and a feed left in memory is copied there
// Again each time. The graph requires the inputs of every slot, so one no LoRA fills is fed zeros, which slots of one
// Size share. Its scale input is always one, each file's strength being in its matrices
export const createLoraFeeds = (
  device: GPUDevice,
  fills: readonly LoraSlotFill[],
  slots: readonly LoraSlot[],
): ImageStudioLoraFeeds => {
  const buffers: GPUBuffer[] = [];
  // A new buffer holds zeros, so one given no values is never written
  const createBuffer = (length: number, values?: Float32Array) => {
    const buffer = device.createBuffer({
      size: Math.ceil((length * Float32Array.BYTES_PER_ELEMENT) / 16) * 16,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
    });
    if (values) device.queue.writeBuffer(buffer, 0, values);
    buffers.push(buffer);
    return buffer;
  };
  const lengthZerosMap = new Map<number, GPUBuffer>();
  const getZeros = (length: number) => getOrCreate(lengthZerosMap, length, () => createBuffer(length));
  const one = createBuffer(1, Float32Array.of(1));
  const slotNameFillMap = new Map(fills.map((fill) => [fill.slotName, fill]));
  const feeds: Record<string, Tensor> = {};
  for (const { inputDimension, outputDimension, slotName } of slots) {
    const fill = slotNameFillMap.get(slotName);
    const names = getLoraFeedNames(slotName);
    const downLength = LORA_SLOT_RANK * inputDimension;
    const upLength = outputDimension * LORA_SLOT_RANK;
    const down = fill ? createBuffer(downLength, fill.down) : getZeros(downLength);
    const up = fill ? createBuffer(upLength, fill.up) : getZeros(upLength);
    feeds[names.down] = toTensor(down, [LORA_SLOT_RANK, inputDimension]);
    feeds[names.up] = toTensor(up, [outputDimension, LORA_SLOT_RANK]);
    feeds[names.scale] = toTensor(one, [1]);
  }
  return {
    feeds,
    release: () => {
      for (const buffer of buffers) buffer.destroy();
    },
  };
};
