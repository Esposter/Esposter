// A region's capital: the areas of the game's own area table whose transport points stand round it, each named as the
// Table's English text names it, and the landmark of the region's data that draws it, absent where the region's lofts
// Do. Its city areas are found by its place (`selectCityAreasInView`, and the one it stands in by
// `selectCapitalCityArea`)
export interface RegionCapital {
  areaNames: string[];
  landmarkId?: string | undefined;
}
