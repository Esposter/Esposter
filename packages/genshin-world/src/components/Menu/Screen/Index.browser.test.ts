import { props } from "#src/components/Menu/Paimon/Index.fixture";
import MenuScreen from "#src/components/Menu/Screen/Index.vue";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("menuScreen", () => {
  test("a shop opened in the world gets no second dialog from the menu", async () => {
    expect.hasAssertions();

    const { checkIsBuilt: _, ...screenProps } = props;
    const initialProps: { screenKind: ScreenKind } & typeof screenProps = {
      ...screenProps,
      screenKind: ScreenKind.Chat,
    };
    const { rerender } = await render(MenuScreen, { props: initialProps });
    const dialog = page.getByRole("dialog");

    await expect.element(dialog).toBeVisible();

    await rerender({ screenKind: ScreenKind.Shop });

    await expect.element(dialog).not.toBeInTheDocument();
  });
});
