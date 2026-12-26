import type { ScenePlace } from "#src/models/genshinAssets/world/ScenePlace";

// A transport point of the scene, the kind a statue and a waypoint share: the area it stands in by the area table's ID,
// If the dump names one, its key in the dump's category, where a jump to it lands and faces, and where the statue or
// The waypoint itself stands, a few steps from there
export interface SceneTransportPoint extends ScenePlace {
  area?: number | undefined;
  id: string;
  stand: ScenePlace;
}
