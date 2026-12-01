import type { EditorToolbarItem } from "#src/models/editor/EditorToolbarItem";

import { getToolbarFolds } from "#src/services/editor/getToolbarFolds";
import { takeOne } from "@esposter/shared";

// The bar's fold: the items it always holds in its overflow menu, and the drawn items that do not fit its width
export const useToolbarFolds = (
  toolbar: Readonly<ShallowRef<HTMLElement | null>>,
  flatEntries: ComputedRef<{ item: EditorToolbarItem }[]>,
) => {
  // The bar draws every item while it measures, and reads each item's width and the overflow button's once when its
  // Items change, so the fold is a computation over those numbers and the toolbar's own width, not a measure per frame
  const isMeasuring = ref(false);
  const itemWidths = shallowRef<number[]>([]);
  const overflowWidth = ref(0);
  // The bar and its groups space their items by one gap, so the bar's column gap is the gap every item takes after it
  const gap = ref(0);
  // Nothing folds until the observer has read the toolbar's width
  const availableWidth = ref(Number.POSITIVE_INFINITY);
  // The items always held in the overflow menu, which the bar never draws
  const heldEntries = computed(() => flatEntries.value.filter(({ item }) => item.isInOverflow));
  const isOverflowHeld = computed(() => heldEntries.value.length > 0);
  // The items the bar draws and measures, in the order it draws them. An item held in the overflow menu is never drawn,
  // So it takes no width and is not one of the measured items
  const drawnEntries = computed(() => flatEntries.value.filter(({ item }) => !item.isInOverflow));
  const drawnFolds = computed(() => {
    if (isMeasuring.value) return drawnEntries.value.map(() => false);

    return getToolbarFolds({
      availableWidth: availableWidth.value,
      gap: gap.value,
      isOverflowHeld: isOverflowHeld.value,
      items: drawnEntries.value.map(({ item }, index) => ({
        isPinned: item.isPinned,
        width: itemWidths.value[index] ?? 0,
      })),
      overflowWidth: overflowWidth.value,
    });
  });
  // The overflow menu holds the items always held there, and the drawn items that do not fit
  const foldedValues = computed(
    () =>
      new Set([
        ...heldEntries.value.map(({ item }) => item.value),
        ...drawnEntries.value.filter((_entry, index) => drawnFolds.value[index]).map(({ item }) => item.value),
      ]),
  );
  const measure = async () => {
    isMeasuring.value = true;
    await nextTick();
    const itemElements = toolbar.value?.querySelectorAll('[role="radio"], [data-toolbar-item]') ?? [];
    itemWidths.value = Array.from(itemElements, (element) => element.getBoundingClientRect().width);
    overflowWidth.value = toolbar.value?.querySelector("[data-toolbar-overflow]")?.getBoundingClientRect().width ?? 0;
    const bar = toolbar.value;
    // A gap the browser does not report (a computed style with none, as happy-dom gives) reads NaN, which is no gap.
    /* oxlint-disable-next-line unicorn/prefer-number-coercion -- runtime: styles are px-suffixed ("4px"), Number()
       would be NaN */
    gap.value = bar ? Number.parseFloat(window.getComputedStyle(bar).columnGap) || 0 : 0;
    isMeasuring.value = false;
  };

  useResizeObserver(toolbar, (entries) => {
    const entry = takeOne(entries);
    availableWidth.value = entry.contentRect.width;
  });
  onMounted(async () => {
    await measure();
  });
  watch(flatEntries, async () => {
    await measure();
  });
  return { foldedValues, isMeasuring };
};
