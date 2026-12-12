// @vitest-environment happy-dom
import { mountInHost } from "#shared/test/mountInHost.test";
import UiFieldLabel from "#src/components/Ui/FieldLabel.vue";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";

describe("uiFieldLabel", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";

    test("a required label draws its mark", () => {
      expect.hasAssertions();

      const component = mountInHost(UiFieldLabel, { props: { isRequired: true, label } });

      expect(component.get('[aria-hidden="true"]').text()).toBe("*");
      expect(component.text()).toBe(`${label} * required`);
    });

    test("an optional label draws none", () => {
      expect.hasAssertions();

      const component = mountInHost(UiFieldLabel, { props: { label } });

      expect(component.find('[aria-hidden="true"]').exists()).toBe(false);
      expect(component.text()).toBe(label);
    });
  });
});
