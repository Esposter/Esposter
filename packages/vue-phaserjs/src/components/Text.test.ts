import Text from "#src/components/Text.vue";
import { useTextStore } from "#src/store/text";
import { setupGameObjectSuite } from "#src/test/fixtures/setupGameObjectSuite.test";
import { startTestScene } from "#src/test/fixtures/startTestScene.test";
import { GameObjects } from "phaser";
import { assert, describe, expect, test } from "vitest";

describe("text", () => {
  const { mountGameObject, sceneKey } = setupGameObjectSuite();
  const fontSize = "1px";

  test("merges defaultTextStyle from store with the provided style", () => {
    expect.hasAssertions();

    mountGameObject(Text, { props: { configuration: { style: { fontSize }, text: "", x: 0, y: 0 } } });

    const textStore = useTextStore();
    textStore.defaultTextStyle = { fontSize: "0px" };

    const scene = startTestScene(sceneKey);
    const capturedText = scene.children.list.find((gameObject) => gameObject instanceof GameObjects.Text);

    assert.exists(capturedText);

    // Provided style.fontSize overrides the default
    expect(capturedText.style.fontSize).toBe(fontSize);

    textStore.defaultTextStyle = undefined;
  });

  test("keeps the store's default for a style field the configuration leaves undefined", () => {
    expect.hasAssertions();

    const textStore = useTextStore();
    textStore.defaultTextStyle = { fontSize: "0px" };
    mountGameObject(Text, { props: { configuration: { style: { fontSize: undefined }, text: "", x: 0, y: 0 } } });

    const scene = startTestScene(sceneKey);
    const capturedText = scene.children.list.find((gameObject) => gameObject instanceof GameObjects.Text);

    assert.exists(capturedText);

    expect(capturedText.style.fontSize).toBe("0px");

    textStore.defaultTextStyle = undefined;
  });
});
