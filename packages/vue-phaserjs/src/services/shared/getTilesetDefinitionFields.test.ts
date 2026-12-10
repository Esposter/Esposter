import { getTilesetDefinitionFields } from "#src/services/shared/getTilesetDefinitionFields";
import { describe, expect, test } from "vitest";

describe(getTilesetDefinitionFields, () => {
  // A definition without a firstgid once blanked the map's, which left Phaser mapping no tile ids for the tileset
  test("keeps the map's firstgid and returns only the fields the definition sets", () => {
    expect.hasAssertions();

    expect(
      getTilesetDefinitionFields({
        columns: 1,
        firstgid: undefined,
        margin: undefined,
        name: "a",
        tilecount: 1,
        tileheight: 1,
        tilewidth: 1,
      }),
    ).toStrictEqual({ columns: 1, name: "a", tilecount: 1, tileheight: 1, tilewidth: 1 });
  });
});
