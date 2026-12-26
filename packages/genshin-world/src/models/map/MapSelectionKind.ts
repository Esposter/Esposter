// What the map's side panel is open on
export const MapSelectionKind = { Landmarks: "Landmarks", Pin: "Pin", Regions: "Regions" } as const;
export type MapSelectionKind = (typeof MapSelectionKind)[keyof typeof MapSelectionKind];
