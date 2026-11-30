import { props } from "#src/components/Menu/Exit/Index.fixture";
import MenuExit from "#src/components/Menu/Exit/Index.vue";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("menuExit", () => {
  test("the prompt asks the quit question", async () => {
    expect.hasAssertions();

    await render(MenuExit, { props });

    await expect
      .element(page.getByText(ENGLISH_GAME_TEXT[GameTextKey.QuitConfirmQuestion], { exact: true }))
      .toBeInTheDocument();
  });

  test.each([
    { button: GameTextKey.Cancel, fired: "onClose", kept: "onQuit" },
    { button: GameTextKey.Confirm, fired: "onQuit", kept: "onClose" },
  ] as const)("$button fires $fired and not $kept", async ({ button, fired, kept }) => {
    expect.hasAssertions();

    const handlers = { onClose: vi.fn<() => void>(), onQuit: vi.fn<() => void>() };
    await render(MenuExit, { attrs: handlers, props });
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[button] }).click();

    expect(handlers[fired]).toHaveBeenCalledExactlyOnceWith();
    expect(handlers[kept]).not.toHaveBeenCalled();
  });
});
