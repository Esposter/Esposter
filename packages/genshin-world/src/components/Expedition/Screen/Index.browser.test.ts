import type { Expedition } from "#src/models/expedition/Expedition";

import { props } from "#src/components/Expedition/Screen/Index.fixture";
import ExpeditionScreen from "#src/components/Expedition/Screen/Index.vue";
import { KAEYA_CHARACTER_ID } from "#src/services/kit/characters/kaeyaKit";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { assert, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("expeditionScreen", () => {
  test("the reward preview follows the saved duration even when the picker defaults to another", async () => {
    expect.hasAssertions();

    const [expedition] = props.expeditions;
    const place = props.places.find(({ id }) => id === props.place);

    assert.exists(expedition);
    assert.exists(place);

    const reward = place.durations.find(({ hours }) => hours === expedition.hours)?.items.at(0);

    assert.exists(reward);

    await render(ExpeditionScreen, {
      props: { ...props, expeditions: [{ ...expedition, placeId: place.id }], place: place.id },
    });

    await expect
      .element(page.getByText(`${reward.minCount}~${reward.maxCount}`, { exact: true }).first())
      .toBeVisible();
  });

  test.each([
    { elapsed: 1, hours: 12, title: "an early recall asks first" },
    { elapsed: 12, hours: 6, title: "a returned trip whose duration is no longer offered can be recalled" },
  ])("$title", async ({ elapsed, hours }) => {
    expect.hasAssertions();

    const expedition: Expedition = {
      characterId: KAEYA_CHARACTER_ID,
      hours,
      leftAt: props.now.subtract({ hours: elapsed }),
      placeId: props.place ?? 0,
    };
    const onUpdateExpeditions = vi.fn<(expeditions: Expedition[]) => void>();
    await render(ExpeditionScreen, {
      attrs: { "onUpdate:expeditions": onUpdateExpeditions },
      props: { ...props, expeditions: [expedition], place: expedition.placeId },
    });
    const recallButton = page.getByRole("button", {
      exact: true,
      name: ENGLISH_GAME_TEXT[GameTextKey.ExpeditionRecall],
    });

    await recallButton.click();

    await expect.element(page.getByText(ENGLISH_GAME_TEXT[GameTextKey.ExpeditionRecallConfirm])).toBeVisible();
    expect(onUpdateExpeditions).not.toHaveBeenCalled();

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Cancel] }).click();

    expect(onUpdateExpeditions).not.toHaveBeenCalled();

    await recallButton.click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Confirm] }).click();

    expect(onUpdateExpeditions).toHaveBeenCalledExactlyOnceWith([]);
  });
});
