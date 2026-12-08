import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";

import CharacterScene from "#src/components/Character/Scene/Index.vue";
import { Element } from "#src/models/shared/Element";
import { ElementNebulaMap } from "#src/services/character/ElementNebulaMap";
import { CharacterMenuTab } from "genshin-interface";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";

describe("characterScene", () => {
  const CHARACTER_ID = 10000103;
  const characterPackReader: CharacterPackReader = {
    characterId: CHARACTER_ID,
    key: "xilonen",
    readFile: () => Promise.resolve(undefined),
  };

  test("the chosen character stands in the middle over its element's background", async () => {
    expect.hasAssertions();

    await render(CharacterScene, {
      props: { characterPackReader, element: Element.Pyro, tab: CharacterMenuTab.Attributes },
    });
    const scene = document.querySelector<HTMLElement>(".scene");

    expect(scene?.style.getPropertyValue("--nebula-centre")).toBe(ElementNebulaMap[Element.Pyro].centre);
    expect(scene?.style.getPropertyValue("--nebula-edge")).toBe(ElementNebulaMap[Element.Pyro].edge);
    expect(scene?.querySelector("canvas")).not.toBeNull();
  });

  test("a character without a pack keeps the element's background with no model drawn", async () => {
    expect.hasAssertions();

    await render(CharacterScene, { props: { element: Element.Pyro, tab: CharacterMenuTab.Attributes } });

    expect(document.querySelector(".scene canvas")).toBeNull();
  });
});
