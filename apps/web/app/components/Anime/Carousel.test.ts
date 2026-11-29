// @vitest-environment nuxt
import Carousel from "#src/components/Anime/Carousel.vue";
import { describe, expect, test } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

describe("carousel", () => {
  test("the server renders the skeleton in place of the drawing", async () => {
    expect.hasAssertions();

    const html = await renderToString(createSSRApp(Carousel));

    expect(html).toContain('class="skeleton"');
  });
});
