// A region's first landmark and where it stands: the areas of the game's own area table whose transport points stand
// Round it, each named as the table's English text names it. Its city areas are found by that place
// (`selectCityAreasInView`, and the one it stands in by `selectCapitalCityArea`)
export interface RegionCapital {
  areaNames: string[];
  landmarkId: string;
}
