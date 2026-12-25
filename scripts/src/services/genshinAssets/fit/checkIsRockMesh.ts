import { createMeshFamilyCheck } from "#src/services/genshinAssets/fit/createMeshFamilyCheck";

// A rock object's mesh, of the families `Area_<code>_Rock_`, `Area_<code>_Stone_` and `Area_<code>_Berg_`: a rock, a
// Boulder or a cliff of ice.
// What the families also name and is not a rock: the wall and road of a built area, and a lamp in a stone's shape
export const checkIsRockMesh = createMeshFamilyCheck(
  /^Area_[A-Za-z]+_(?:Berg|Rock|Stone)_/u,
  /RockWall|RockRoad|Stonelamp/u,
);
