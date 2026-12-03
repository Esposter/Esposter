import type { DataLayerName } from "#src/services/dungeons/tilemap/constants";

import { LayerName } from "#shared/generated/tiled/layers/Home/LayerName";
import { DebugChannel } from "#src/models/debug/DebugChannel";

// The tilemap's data layers are never drawn on their own, each drawn by its channel's visualiser.
// Keyed by the data layers, a data layer without a channel is a type error.
const CHANNEL_BY_DATA_LAYER: Record<DataLayerName, DebugChannel> = {
  [LayerName.Collision]: DebugChannel.CollisionLayer,
  [LayerName.Encounter]: DebugChannel.EncounterLayer,
};

export const DEBUG_LAYERS = Object.entries(CHANNEL_BY_DATA_LAYER).map(([layerName, channel]) => ({
  channel,
  layerName,
}));
