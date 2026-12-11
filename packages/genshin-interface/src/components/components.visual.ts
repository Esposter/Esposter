import type { ComponentFixture } from "#src/models/ComponentFixture";
import type { Component } from "vue";

import GameScreen from "#src/components/GameScreen/Index.vue";
import "@fontsource/signika/600.css";
import { InteractionStates } from "#src/models/InteractionState";
import { assertSettledRender } from "#src/services/assertSettledRender";
import { FIXTURE_IMAGE_NAME } from "#src/services/constants";
import { createVisualComparisonRecord } from "#src/services/createVisualComparisonRecord";
import { getFixtureImageName } from "#src/services/getFixtureImageName";
import { holdAnimations } from "#src/services/holdAnimations";
import { recordConsoleWarnings } from "#src/services/recordConsoleWarnings";
import { afterAll, assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";
import { defineComponent, h, vaporInteropPlugin } from "vue";

// Every component folder's `Index.vue` with an `Index.fixture.ts` beside it, drawn alone at the middle of a game screen
// On a mid grey the game's pale and dark pieces both read against, shot to its own box and held to its own image,
// `Index.png` in the same folder, and each variant to one of its own named after it. A mismatch is listed after the
// Cases rather than failed, and a missing image is written by the run; a run with `-u` takes each render as its new
// Image set by the browser config from the run's update flag (`vitest.browser.config.ts`)
declare const IS_VISUAL_UPDATE: boolean;
const components = import.meta.glob<Component>("./**/Index.vue", { eager: true, import: "default" });
const fixtures = import.meta.glob<ComponentFixture>("./**/Index.fixture.ts", { eager: true });
// The screen root and the rect a piece is placed by draw nothing of their own, so they have no image to hold
const LAYOUT_COMPONENTS = new Set(["./GameRect/Index.vue", "./GameScreen/Index.vue", "./TwoColumnScreen/Index.vue"]);
const COMPONENT_FILE = "/Index.vue";
const STAGE_STYLE = { background: "#6b7280", display: "grid", placeItems: "center" };
const cases: {
  component: Component;
  imageName: string;
  props: Record<string, unknown>;
  slot?: string | undefined;
  title: string;
}[] = [];
for (const [path, { props, scenarios = {}, slot, variants = {} }] of Object.entries(fixtures)) {
  const componentPath = path.replace(/\.fixture\.ts$/u, ".vue");
  const component = components[componentPath];
  if (!component) continue;
  const directory = componentPath.slice("./".length, -COMPONENT_FILE.length);
  const imageName = `${directory}/${FIXTURE_IMAGE_NAME}`;
  cases.push({ component, imageName, props, slot, title: imageName });
  for (const [variant, variantProps] of Object.entries(variants)) {
    const variantImageName = `${directory}/${getFixtureImageName(variant)}`;
    cases.push({
      component,
      imageName: variantImageName,
      props: { ...props, ...variantProps },
      slot,
      title: scenarios[variant] ?? variantImageName,
    });
  }
}

describe("genshin-interface components", () => {
  const visualComparison = createVisualComparisonRecord();

  afterAll(() => {
    visualComparison.report();
  });

  test("every component but the layout ones and the pieces has a fixture", () => {
    expect.hasAssertions();

    // A piece sits in a folder whose parent folder is itself a component, drawn inside that parent and never alone
    const componentPaths = Object.keys(components).filter(
      (path) => !LAYOUT_COMPONENTS.has(path) && !(path.replace(/\/[^/]+\/Index\.vue$/u, COMPONENT_FILE) in components),
    );
    const fixturePaths = new Set(Object.keys(fixtures).map((path) => path.replace(/\.fixture\.ts$/u, ".vue")));

    expect(componentPaths.filter((path) => !fixturePaths.has(path))).toStrictEqual([]);
  });

  test.for(cases)("$title", async ({ component, imageName, props, slot }) => {
    expect.hasAssertions();

    const warnings = await recordConsoleWarnings(async () => {
      // A state the fixture forces is the stage's, which every button drawn on it takes
      const { interactionState, ...componentProps } = props;
      const { container } = await render(
        defineComponent({
          // @TODO: https://github.com/vuejs/test-utils/issues/3054
          // Drop the element once a released @vue/test-utils mounts a Vapor component in a virtual-DOM root (task 7.9)
          // The root is an element, not the screen: the released test utilities read the subTree of a component root.
          // A Vapor component has none, so `display: contents` keeps the element out of the layout, and the Vapor
          // Screen mounts inside it through the interop plugin
          render: () =>
            h("div", { style: { display: "contents" } }, [
              h(
                GameScreen,
                { interactionState: InteractionStates.find((state) => state === interactionState), style: STAGE_STYLE },
                () => h(component, componentProps, slot ? () => slot : undefined),
              ),
            ]),
        }),
        { global: { plugins: [vaporInteropPlugin] } },
      );
      await window.document.fonts.ready;
      holdAnimations();

      // The component's own box alone, so its image is the component rather than the stage around it
      const element = container.querySelector(".game-screen")?.firstElementChild;
      assert(element);

      // The package does not depend on `@esposter/shared`, so a rejection is read from `allSettled` rather than
      // `neverthrow`
      const [comparison] = await Promise.allSettled([
        (async () => {
          // The update path writes what the matcher captured, so a render still changing across frames is refused
          // Before it
          if (IS_VISUAL_UPDATE) await assertSettledRender(page.elementLocator(element), imageName);

          await expect.element(page.elementLocator(element)).toMatchScreenshot(imageName);
        })(),
      ]);
      if (comparison.status === "fulfilled") visualComparison.recordWithinBar();
      else visualComparison.recordFailure(comparison.reason, imageName);
    });

    expect(warnings, "the console logged while the fixture mounted").toStrictEqual([]);
  });
});
