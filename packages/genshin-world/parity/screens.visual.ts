import "@fontsource/signika/600.css";
import { SCREEN_BOX_WIDTH } from "#parity/constants";
import { getScreenBoxStyle } from "#parity/getScreenBoxStyle";
import { loadScreens } from "#parity/screens";
import { capitalize, getResultAsync } from "@esposter/shared";
import {
  assertSettledRender,
  createVisualComparisonRecord,
  holdAnimations,
  recordConsoleWarnings,
} from "genshin-interface";
import { FIXTURE_IMAGE_NAME, FIXTURE_VARIANT_SEPARATOR } from "genshin-interface/constants";
import { getFixtureImageName } from "genshin-interface/getFixtureImageName";
import { afterAll, assert, beforeAll, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";
import { defineComponent, h } from "vue";

// Each screen against its own image, `Index.png` in its own folder beside its `Index.vue` and `Index.fixture.ts`, and
// Each Of its fixture's variants against one named after it, a moving screen held still by its fixture's `stillProps`.
// A Mismatch is listed after the cases rather than failed, and a missing image is written; `genshin:parity approve`
// Writes an Image as a snapshot of the current render, beside the compare's score. Each is shot in the parity page's
// Box, over a grey Backdrop, as the page draws it. The grey a screen is drawn over in its box: the screens are drawn
// Pale for the game's world, which a white backdrop hides, And a mid tone keeps both their light and their dark pieces
// Visible
const SCREEN_BACKDROP_COLOR = "#4a5560";
// The window the box fills at its width, so the box's height is the window's and a unit is a pixel, as on the parity
// Page
const SCREEN_BOX_HEIGHT = 1080;
// Set by the browser config from the run's update flag (`vitest.browser.config.ts`)
declare const IS_VISUAL_UPDATE: boolean;
const screens = await loadScreens();
const cases: ((typeof screens)[number] & { imageName: string; title: string })[] = [];
for (const screen of screens.filter(({ isMotionOnly }) => !isMotionOnly)) {
  cases.push({
    ...screen,
    imageName: FIXTURE_IMAGE_NAME,
    props: { ...screen.props, ...screen.stillProps },
    title: screen.name,
  });
  for (const [variant, variantProps] of Object.entries(screen.variants ?? {}))
    cases.push({
      ...screen,
      imageName: getFixtureImageName(variant),
      props: { ...screen.props, ...variantProps, ...screen.stillProps },
      title: `${screen.name}${FIXTURE_VARIANT_SEPARATOR}${variant}`,
    });
}

describe("interface screens", () => {
  // The window's size as the file opens it, put back once the cases are shot so the browser suite's other files keep
  // Theirs
  const viewportBefore = { height: window.innerHeight, width: window.innerWidth };
  const visualComparison = createVisualComparisonRecord();

  beforeAll(async () => {
    await page.viewport(SCREEN_BOX_WIDTH, SCREEN_BOX_HEIGHT);
  });

  afterAll(async () => {
    await page.viewport(viewportBefore.width, viewportBefore.height);
    visualComparison.report();
  });

  const shootCase = async ({ component, directory, imageName, props, readyEvent, title }: (typeof cases)[number]) => {
    const warnings = await recordConsoleWarnings(async () => {
      // The screen drawn the way the parity page draws it: in the page's box over the grey backdrop, so the image is
      // The box And not the body around it
      const { promise: ready, resolve: resolveReady } = Promise.withResolvers<void>();
      const readyProps = readyEvent ? { [`on${capitalize(readyEvent)}`]: resolveReady } : {};
      if (!readyEvent) resolveReady();
      const { container } = await render(
        defineComponent({
          render: () =>
            h(
              "div",
              { style: { ...getScreenBoxStyle(0), background: SCREEN_BACKDROP_COLOR } },
              h(component, { ...props, ...readyProps }),
            ),
        }),
      );
      await window.document.fonts.ready;
      await ready;
      // Held before the first capture, as the interface suite holds its components: a screen's mount animation is
      // Otherwise Caught mid-run by the matcher's first capture
      holdAnimations();

      const box = container.firstElementChild;
      assert(box);
      await getResultAsync(async () => {
        // The update path writes what the matcher captured, so a render still changing across frames is refused before
        // It
        if (IS_VISUAL_UPDATE) await assertSettledRender(page.elementLocator(box), title);

        await expect.element(page.elementLocator(box)).toMatchScreenshot(`${directory}/${imageName}`);
      }).match(
        () => {
          visualComparison.recordWithinBar();
        },
        (error) => {
          visualComparison.recordFailure(error, title);
        },
      );
    });

    return warnings;
  };
  // A test.for takes one timeout for every case it runs, so the screens that declare a timeout are shot together under
  // The longest of theirs, and the rest under the default. A title ends in its screen's name, since the approve command
  // Picks its one screen by that ending
  const timedCases = cases.filter(({ timeoutMs }) => timeoutMs !== undefined);
  const timedTimeoutMs = Math.max(...timedCases.map(({ timeoutMs }) => timeoutMs ?? 0));

  test.for(cases.filter(({ timeoutMs }) => timeoutMs === undefined))(
    "under the default timeout, $title",
    async (screenCase) => {
      expect.hasAssertions();

      const warnings = await shootCase(screenCase);

      expect(warnings, "the console logged while the fixture mounted").toStrictEqual([]);
    },
  );

  test.for(timedCases)("with its own timeout, $title", { timeout: timedTimeoutMs }, async (screenCase) => {
    expect.hasAssertions();

    const warnings = await shootCase(screenCase);

    expect(warnings, "the console logged while the fixture mounted").toStrictEqual([]);
  });
});
