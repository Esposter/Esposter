// @vitest-environment nuxt
import Carousel from "#src/components/Anime/Carousel.vue";
import { describe, expect, test } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";

describe("carousel", () => {
  test("the server render is the skeleton alone, the markup the first client render adopts", async () => {
    expect.hasAssertions();

    const html = await renderToString(createSSRApp(Carousel));

    expect(html).toMatchInlineSnapshot(
      `"<div h-full ui-body><!-- A drawing left keeps its calculator, so coming back to it redraws nothing --><!--[--><div size-full relative><div class="skeleton" data-ui-style="standard" aria-hidden="true" inset-0 absolute data-v-49698af2></div></div><!--]--></div>"`,
    );
  });
});
