// @vitest-environment nuxt
import type { UiTabLink } from "#src/models/ui/UiTabLink";

import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import { setupUiStyle } from "#src/components/Ui/setupUiStyle.test";
import UiTabLinks from "#src/components/Ui/TabLinks.vue";
import { UiStyles } from "#src/models/ui/UiStyle";
import { describe, expect, test } from "vitest";
import { RouterLink } from "vue-router";

describe("uiTabLinks", () => {
  describe.each(UiStyles)("%s", (uiStyle) => {
    setupUiStyle(uiStyle);

    const label = "label";
    const items: UiTabLink[] = [
      { icon: "i-mdi:home", isCurrent: false, title: "a", to: "/" },
      { icon: "i-mdi:home", isCurrent: true, title: "b", to: "/second" },
    ];

    // The real RouterLink, which marks the link it is exactly on as current by itself: the first link here
    test("names its navigation and marks the current link alone, wherever the router is", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiTabLinks, {
        global: { components: { RouterLink } },
        props: { items, label },
        route: "/",
      });

      expect(component.get("nav").attributes("aria-label")).toBe(label);
      expect(
        component
          .findAll("a")
          .map((link) => ({
            current: link.attributes("aria-current"),
            href: link.attributes("href"),
            title: link.text(),
          })),
      ).toStrictEqual([
        { current: undefined, href: "/", title: "a" },
        { current: "page", href: "/second", title: "b" },
      ]);
    });

    test("names each link by its title when it shows its icon alone", async () => {
      expect.hasAssertions();

      const component = await mountSuspendedInHost(UiTabLinks, { props: { isIconOnly: true, items, label } });

      expect(
        component.findAll("a").map((link) => ({ label: link.attributes("aria-label"), text: link.text() })),
      ).toStrictEqual([
        { label: "a", text: "" },
        { label: "b", text: "" },
      ]);
    });
  });
});
