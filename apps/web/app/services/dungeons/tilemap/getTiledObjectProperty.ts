import type { TiledObjectProperty } from "#src/models/dungeons/tilemap/TiledObjectProperty";

import { NotFoundError } from "@esposter/shared";

// Phaser types a Tiled layer's properties as `object[]` because Tiled writes them untyped; this is the one
// Place that gives them the shape Tiled actually emits
export const getTiledObjectProperty = <TValue = never>(properties: object[], name: string) => {
  /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: Phaser's object[] is Tiled's untyped JSON,
     and TValue is the value type the caller states for the property, which no check reads from the file */
  const property = (properties as TiledObjectProperty<TValue>[]).find(
    (tiledObjectProperty) => tiledObjectProperty.name === name,
  );
  if (!property) throw new NotFoundError(getTiledObjectProperty.name, name);
  return property;
};
