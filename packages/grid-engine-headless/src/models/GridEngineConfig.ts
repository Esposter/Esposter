import type { CharacterConfig } from "#src/models/CharacterConfig";
import type { Position } from "#src/models/Position";

// A tile is blocking (true), open (false), or absent on every layer (undefined), and an absent tile blocks
export interface GridEngineConfig {
  characters?: CharacterConfig[];
  pressureGates?: readonly { gate: Position; plate: Position }[];
  tiles: readonly (readonly (boolean | undefined)[])[];
}
