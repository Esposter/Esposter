// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ClickerModelItemList from "#src/components/Clicker/Model/ItemList.vue";
import { DIALOG_CLOSE_DURATION_MS } from "#src/services/ui/constants";
import { ID_SEPARATOR } from "@esposter/shared";
import { afterEach, describe, expect, test, vi } from "vitest";

// A row is found by the key it carries, which the list draws from its label and the item's id
const getRowSelector = (rowId: string) => `[data-item-key="label${ID_SEPARATOR}${rowId}"]`;

describe("clickerModelItemList", () => {
  const id = "a";
  const otherId = "b";
  const item = { id, price: 0 };
  const otherItem = { id: otherId, price: 0 };

  afterEach(() => {
    vi.useRealTimers();
  });

  // A bought upgrade leaves the store's list while its details are still open, and details rendered for an id the list
  // No longer holds hand the detail slot an item that is not there. The details are held through the popover's leave,
  // So they are gone once it has run
  test("closes an item's details once the item leaves the list", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ClickerModelItemList, {
      attachTo: document.body,
      props: { items: [item, otherItem], label: "label", positionArea: "" },
      slots: {
        detail: ({ item: detailItem }: { item: typeof otherItem }) => h("p", { class: "detail" }, detailItem.id),
      },
    });
    await component.get(getRowSelector(otherId)).trigger("click");
    await nextTick();

    expect(component.get(".detail").text()).toBe(otherId);

    vi.useFakeTimers();
    await component.setProps({ items: [item] });
    vi.advanceTimersByTime(DIALOG_CLOSE_DURATION_MS);
    await nextTick();

    expect(component.find(".detail").exists()).toBe(false);
  });

  // A press on another row light-dismisses the open details natively before its click moves them there, and the
  // Browser reports that dismissal after the click: it is the first row's, so it must not clear the second row's
  test("keeps the details of the row pressed next when the first row's dismissal is reported after the move", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ClickerModelItemList, {
      attachTo: document.body,
      props: { items: [item, otherItem], label: "label", positionArea: "" },
      slots: {
        detail: ({ item: detailItem }: { item: typeof otherItem }) => h("p", { class: "detail" }, detailItem.id),
      },
    });
    await component.get(getRowSelector(id)).trigger("click");
    await nextTick();
    await component.get(getRowSelector(otherId)).trigger("click");
    await nextTick();
    // The DOM test environment has no popover API, so the panel being open again is read through the call that
    // Shows it
    const dialog = component.get<HTMLElement>('[role="dialog"]').element;
    const showPopover = vi.fn<HTMLElement["showPopover"]>();
    dialog.showPopover = showPopover;
    dialog.dispatchEvent(Object.assign(new Event("toggle"), { newState: "closed" }));
    await nextTick();

    expect(showPopover).toHaveBeenCalledExactlyOnceWith();
    expect(component.get(".detail").text()).toBe(otherId);
  });
});
