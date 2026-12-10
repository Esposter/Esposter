import type { WikiImagesResponse } from "#src/models/genshinParity/WikiImagesResponse";

import { getWholeScreenImages } from "#src/services/genshinParity/shared/getWholeScreenImages";
import { describe, expect, test } from "vitest";

const page = (title: string, width: number, height: number, url = `https://wiki/${title}`) => ({
  imageinfo: [{ height, url, width }],
  title,
});

describe(getWholeScreenImages, () => {
  test("keeps the images at least 1280 wide of a screen's shape, widest first", () => {
    expect.hasAssertions();

    const response: WikiImagesResponse = {
      query: {
        pages: {
          1: page("a", 1024, 576),
          2: page("b", 1280, 1000),
          3: page("c", 3130, 1730, "a"),
          4: page("d", 2560, 1440),
          5: page("e", 1440, 2560),
        },
      },
    };

    expect(getWholeScreenImages(response)).toStrictEqual([
      { height: 1730, title: "c", url: "a", width: 3130 },
      { height: 1440, title: "d", url: "https://wiki/d", width: 2560 },
    ]);
  });

  test("keeps an image whose aspect ratio is exactly 1.6 or 1.9", () => {
    expect.hasAssertions();

    const response: WikiImagesResponse = { query: { pages: { 1: page("a", 1600, 1000), 2: page("b", 1900, 1000) } } };

    expect(getWholeScreenImages(response).map(({ title }) => title)).toStrictEqual(["b", "a"]);
  });

  test("leaves out a page with no image info, no title, or no pages at all", () => {
    expect.hasAssertions();

    expect(
      getWholeScreenImages({
        query: { pages: { 1: { title: "a" }, 2: { imageinfo: [{ height: 1440, url: "a", width: 2560 }] } } },
      }),
    ).toStrictEqual([]);
    expect(getWholeScreenImages({})).toStrictEqual([]);
  });
});
