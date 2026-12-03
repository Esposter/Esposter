import { LayerName } from "#shared/generated/tiled/layers/Home/LayerName";
import { DebugChannel } from "#src/models/debug/DebugChannel";

export const DEBUG_LAYER_ALPHA = 0.7;
// The tilemap layers that hold gameplay data and are never drawn on their own, each drawn by the visualiser of the
// Channel it is declared under
export const DEBUG_LAYERS = [
  { channel: DebugChannel.CollisionLayer, layerName: LayerName.Collision },
  { channel: DebugChannel.EncounterLayer, layerName: LayerName.Encounter },
] as const;
export const DATA_LAYER_NAMES = new Set<string>(DEBUG_LAYERS.map(({ layerName }) => layerName));
