import type { MapPin } from "#src/models/map/MapPin";
import type { MapSelectionKind } from "#src/models/map/MapSelectionKind";

// What was chosen on the map, which its side panel holds: the landmarks under one press or the one chosen in the list,
// A pin, which is a new one where the press met open land, or the regions the map can be moved to
export type MapSelection =
  | { kind: typeof MapSelectionKind.Landmarks; landmarkIds: string[] }
  | { kind: typeof MapSelectionKind.Pin; pin: MapPin }
  | { kind: typeof MapSelectionKind.Regions };
