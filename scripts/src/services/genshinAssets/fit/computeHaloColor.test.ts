import type { LitPlace } from "#src/models/genshinAssets/fit/LitPlace";
import type { Halo } from "genshin-engine";

import { computeHaloColor } from "#src/services/genshinAssets/fit/computeHaloColor";
import { describe, expect, test } from "vitest";

describe(computeHaloColor, () => {
  const disc: Pick<Halo, "position" | "scale"> = { position: [0, 0, 0], scale: [1, 1, 1] };
  const red: LitPlace = { glow: [2, 0, 0], position: [1, 0, 0] };
  const blue: LitPlace = { glow: [0, 0, 1], position: [100, 0, 0] };

  test.each([
    { color: 0xff0000, litPlaces: [red, blue], title: "the lit parts it reaches" },
    { color: 0x0000ff, litPlaces: [blue], title: "the nearest lit part where it reaches none" },
    { color: 0xffffff, litPlaces: [], title: "no part, white, where none is lit" },
  ])("takes the colour of $title", ({ color, litPlaces }) => {
    expect.hasAssertions();

    expect(computeHaloColor(disc, litPlaces)).toBe(color);
  });

  test("gives lit air no colour of its own", () => {
    expect.hasAssertions();

    expect(computeHaloColor({ ...disc, scale: [100, 1, 1] }, [red])).toBeUndefined();
  });
});
