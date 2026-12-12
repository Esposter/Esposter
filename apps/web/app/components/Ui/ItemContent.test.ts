// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiItemContent from "#src/components/Ui/ItemContent.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiItemContent", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const description = "description";
    const title = "title";

    test.each([UiIconMeaning.Search, undefined])(
      "keeps its mark's column hidden from assistive technology with the mark %s",
      (meaning) => {
        expect.hasAssertions();

        const component = mountInHost(
          defineComponent(() => () => h("div", h(UiItemContent, { description, meaning, title }))),
        );

        expect(component.text()).toBe(`${title} ${description}`);
        expect(component.element.firstElementChild?.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
      },
    );

    test("draws a mark no prop names in the same hidden column", () => {
      expect.hasAssertions();

      const component = mountInHost(
        defineComponent(
          () => () => h("div", h(UiItemContent, { title }, { mark: () => h("svg", { "data-mark": "" }) })),
        ),
      );
      const markColumn = component.element.firstElementChild?.firstElementChild;

      expect(markColumn?.getAttribute("aria-hidden")).toBe("true");
      expect(markColumn?.querySelector("[data-mark]")).not.toBeNull();
    });
  });
});
