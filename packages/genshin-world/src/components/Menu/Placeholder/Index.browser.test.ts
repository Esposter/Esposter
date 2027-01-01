import MenuPlaceholder from "#src/components/Menu/Placeholder/Index.vue";
import { mount } from "@vue/test-utils";
import { ENGLISH_GAME_TEXT, GameTextKey } from "genshin-text";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

describe("menuPlaceholder", () => {
  test("back works from the keyboard while a screen loads", async () => {
    expect.hasAssertions();

    const onClose = vi.fn<() => void>();
    // Browser Vue's render moves the mounted nodes out of their wrapper, dropping the focus set on mount.
    const wrapper = mount(MenuPlaceholder, {
      attachTo: document.body,
      attrs: { onClose },
      experimentalVapor: true,
      props: { gameText: ENGLISH_GAME_TEXT },
    });
    onTestFinished(() => {
      wrapper.unmount();
    });

    await expect.element(page.getByRole("status", { name: ENGLISH_GAME_TEXT[GameTextKey.Loading] })).toBeVisible();
    await expect.element(page.getByRole("button", { name: ENGLISH_GAME_TEXT[GameTextKey.Back] })).toHaveFocus();

    await userEvent.keyboard("{Enter}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
