import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";

import { expectWithinWindowWidth } from "#parity/expectWithinWindowWidth";
import { props, twoSetsProps } from "#src/components/Character/Screen/Index.fixture";
import CharacterScreenContainer from "#src/components/Character/Screen/Index.vue";
import CharacterScreenHost from "#src/components/Character/Screen/IndexHost.test.vue";
import { CHARACTER_TERMS_PATH } from "#src/services/character/constants";
import { CharacterMenuTab } from "genshin-interface";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { assert, describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("characterScreen", () => {
  test("earning the namecard keeps the selected profile entry open", async () => {
    expect.hasAssertions();

    const card = props.friendshipNamecards.find(({ characterId }) => characterId === props.activeCharacterId);

    assert.exists(card);

    const threshold = props.friendshipLevels.find(({ level }) => level === card.level);

    assert.exists(threshold);

    const characters = props.characters.map((character) => ({ ...character, friendshipExp: threshold.exp - 1 }));
    const { container, rerender } = await render(CharacterScreenContainer, {
      props: {
        ...props,
        characters,
        initialTab: CharacterMenuTab.Profile,
        nameText: { ...props.nameText, [card.nameTextId]: "Test card" },
      },
    });

    await expect.element(page.getByRole("article")).toBeVisible();

    const entry = container.querySelectorAll<HTMLButtonElement>(".profile .entry")[1];

    assert.exists(entry);

    entry.click();

    expect(container.querySelector(".profile .namecard")).toBeNull();

    await rerender({ characters: props.characters });

    await expect.element(page.getByText("Test card", { exact: true })).toBeVisible();
    expect(container.querySelector(".profile .entry[aria-pressed=true]")).toBe(entry);
  });

  test("the Friendship row follows a character's current EXP while Attributes stays open", async () => {
    expect.hasAssertions();

    const characters = props.characters.map((character) => ({ ...character, friendshipExp: 0 }));
    const { container, rerender } = await render(CharacterScreenContainer, { props: { ...props, characters } });

    expect(container.querySelector(".friendship .value")?.textContent).toBe("1");

    await rerender({ characters: props.characters });

    expect(container.querySelector(".friendship .value")?.textContent).toBe(String(props.friendshipLevels.length));
  });

  // Its frame is wider than 16:9, so the window it is drawn in must hold the rightmost of its pieces
  test("the character screen's pieces stay inside the window's width", async () => {
    expect.hasAssertions();

    const { container } = await render(CharacterScreenContainer, { props });

    expectWithinWindowWidth(container);
  });

  // Two pieces each of two sets: both sets' names draw above their bonuses, not only the first set's name
  test("each set the worn artifacts make shows its own name", async () => {
    expect.hasAssertions();

    await render(CharacterScreenContainer, { props: twoSetsProps });

    await expect.element(page.getByText("Scroll of the Hero of Cinder City", { exact: true })).toBeVisible();
    await expect.element(page.getByText("Gilded Dreams", { exact: true })).toBeVisible();
  });

  test("the artifact panel opens the worn piece's stats in place of the set bonuses", async () => {
    expect.hasAssertions();

    await render(CharacterScreenContainer, { props: twoSetsProps });
    await page.getByRole("button", { name: ENGLISH_GAME_TEXT[GameTextKey.ArtifactDetails] }).click();

    await expect
      .element(page.getByText(ENGLISH_GAME_TEXT[GameTextKey.ArtifactSlotFlowerOfLife], { exact: true }))
      .toBeVisible();
    await expect.element(page.getByText("Gilded Dreams", { exact: true })).not.toBeInTheDocument();
  });

  // The world mounts the terms in the screen's slot, which the screen passes the character it shows: the terms are the
  // Pack's, read from the reader of that character
  test("a chosen character's terms show beside it", async () => {
    expect.hasAssertions();

    const termsText = "Terms of the pack beside the character";
    const characterPackReader: CharacterPackReader = {
      characterId: props.activeCharacterId,
      key: "",
      readFile: (path) => Promise.resolve(path === CHARACTER_TERMS_PATH ? new Blob([termsText]) : undefined),
    };

    await render(CharacterScreenHost, {
      props: {
        characterIdPackReaderMap: new Map([[props.activeCharacterId, characterPackReader]]),
        screenProps: props,
      },
    });

    await expect.element(page.getByText(termsText, { exact: true })).toBeVisible();
  });

  // A portrait the game draws is a disc in its measured colour, so the screen holds no picture, element or background
  test("a screen with a portrait holds a stand-in", async () => {
    expect.hasAssertions();

    const { container } = await render(CharacterScreenContainer, { props });

    expect(container.querySelectorAll(".character").length).toBeGreaterThan(0);
    expect(container.querySelectorAll("img, picture, image")).toHaveLength(0);

    const pictures = Array.from(
      container.querySelectorAll("*"),
      (element) => getComputedStyle(element).backgroundImage,
    ).filter((image) => image.includes("url("));

    expect(pictures).toStrictEqual([]);
  });
});
