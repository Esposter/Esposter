import type { AuthoredCatalogue } from "#src/models/world/AuthoredCatalogue";

import { RegionId } from "#src/models/shared/RegionId";
import { AreaTerrainType } from "#src/models/world/AreaTerrainType";
import { WorldLayer } from "#src/models/world/WorldLayer";
import { joinCatalogueOutlines } from "#src/services/world/joinCatalogueOutlines";
import { WeatherKind } from "genshin-engine/pure";
import { describe, expect, test } from "vitest";

describe(joinCatalogueOutlines, () => {
  const id = "a";
  const area = { id, layer: WorldLayer.Surface, name: "", subregion: "", weathers: [WeatherKind.Clear] };
  const subarea = { id, name: "" };
  const catalogue: AuthoredCatalogue = {
    regions: [{ areas: [{ ...area, subareas: [subarea] }], id: RegionId.Mondstadt, name: "" }],
  };

  test("an area and a subarea take the outlines the game draws of them", () => {
    expect.hasAssertions();

    const outline = [{ x: 0, z: 0 }];
    const ground = { areaTerrainType: AreaTerrainType.City, outlines: [outline] };
    const { regions } = joinCatalogueOutlines(catalogue, { areas: { [id]: outline }, subareas: { [id]: ground } });

    expect(regions).toStrictEqual([
      { areas: [{ ...area, outline, subareas: [{ ...subarea, ...ground }] }], id: RegionId.Mondstadt, name: "" },
    ]);
  });

  test("an area and a subarea the game draws nothing for have no outline", () => {
    expect.hasAssertions();

    const { regions } = joinCatalogueOutlines(catalogue, { areas: {}, subareas: {} });
    const bareSubarea = { ...subarea, areaTerrainType: AreaTerrainType.None, outlines: [] };

    expect(regions).toStrictEqual([
      { areas: [{ ...area, outline: [], subareas: [bareSubarea] }], id: RegionId.Mondstadt, name: "" },
    ]);
  });
});
