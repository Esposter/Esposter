import type { LoraLayer } from "#src/models/LoraLayer";

export interface LoraKeyMapping {
  layers: LoraLayer[];
  // The file's keys that map to no slot, in the order the file holds them
  skipped: string[];
}
