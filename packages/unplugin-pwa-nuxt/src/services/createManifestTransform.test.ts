import { createManifestTransform } from "#src/services/createManifestTransform";
import { describe, expect, test } from "vitest";

describe(createManifestTransform, () => {
  const transform = createManifestTransform("/app/");

  test("the app's own page is keyed as the base URL and another page as its route", async () => {
    expect.hasAssertions();

    const { manifest } = await transform([
      { revision: "", size: 0, url: "index.html" },
      { revision: "", size: 0, url: "about/index.html" },
      { revision: "", size: 0, url: "contact.html" },
    ]);

    expect(manifest.map(({ url }) => url)).toStrictEqual(["/app/", "about", "contact"]);
  });
});
