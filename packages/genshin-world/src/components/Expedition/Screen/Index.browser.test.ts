import type { Expedition } from "#src/models/expedition/Expedition";

import { props } from "#src/components/Expedition/Screen/Index.fixture";
import ExpeditionScreen from "#src/components/Expedition/Screen/Index.vue";
import { KAEYA_CHARACTER_ID } from "#src/services/kit/characters/kaeyaKit";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("expeditionScreen", () => {
  // Kaeya is out to the picked place an hour into a twelve-hour expedition, so its recall is on the place's button. The
  // Press opens the game's prompt and takes nothing yet, Cancel keeps the expedition, and only the prompt's Confirm
  // Takes it off the list
  test("an early recall asks first", async () => {
    expect.hasAssertions();

    const expedition: Expedition = {
      characterId: KAEYA_CHARACTER_ID,
      hours: 12,
      leftAt: props.now.subtract({ hours: 1 }),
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
