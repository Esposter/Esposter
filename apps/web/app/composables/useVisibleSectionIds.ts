import { getVisibleSectionIds } from "#src/services/shared/getVisibleSectionIds";

// Same members in the same order. Both halves are load-bearing and only one of them is visible at a glance: a
// Prefix passes `every` on its own, so dropping the length clause reads right and answers wrong
const checkIsSameOrder = <T>(values: readonly T[], otherValues: readonly T[]) =>
  values.length === otherValues.length && values.every((value, index) => value === otherValues[index]);
// The one scrollspy behind every section-navigation sidebar — the docs table of contents, the user settings page,
// The settings dialog. A section spans from its own anchor element down to the next one, so every section
// Overlapping the viewport is highlighted: reading the body under one heading while the next heading is on screen
// Highlights both, which is what lets the rail stretch rather than point.
//
// Driven by an observer rather than by the scroll event, because the set changes at exactly one kind of moment: an
// Anchor crossing an edge of the effective viewport. Those crossings are the observer's own callbacks, so there is
// Nothing to look for in between — where a scroll listener re-measured every anchor several hundred times per
// Section to find the handful of frames where the answer had moved.
export const useVisibleSectionIds = (
  sectionIds: MaybeRefOrGetter<string[]>,
  // The id of the scroll container, for sections that scroll inside a panel rather than with the page. Taken as an
  // Id rather than an element because the container is rendered by a sibling that mounts after this caller does.
  containerId?: string,
) => {
  const visibleIds = ref<string[]>([]);
  const sections = shallowRef<HTMLElement[]>([]);
  const container = shallowRef<HTMLElement>();
  const documentBody = shallowRef<HTMLElement>();
  // Sections set scroll-margin-top to clear the sticky app bar, so reuse it as the effective top of the viewport
  // Instead of duplicating the offset here — it is both the observer's top inset and the line a section has to
  // Reach past to count as visible. A panel needs neither: its own box is the band, and the observer rooted on it
  // Already clips at those edges.
  const getViewportBounds = () => {
    if (container.value) {
      const { bottom, top } = container.value.getBoundingClientRect();
      return { bottom, top };
    }

    const firstSection = sections.value.at(0);
    // Computed styles are px-suffixed ("112px"), so the value is read with parseFloat rather than Number()
    // oxlint-disable-next-line unicorn/prefer-number-coercion -- runtime: Number() would be NaN on a px-suffixed value
    const scrollMarginTop = firstSection ? Number.parseFloat(window.getComputedStyle(firstSection).scrollMarginTop) : 0;
    return { bottom: window.innerHeight, top: scrollMarginTop || 0 };
  };
  const updateVisibleIds = () => {
    const { bottom, top } = getViewportBounds();
    const newVisibleIds = getVisibleSectionIds(
      sections.value.map((section) => ({ id: section.id, top: section.getBoundingClientRect().top })),
      top,
      bottom,
    );
    // Keep the last non-empty set (e.g. a long intro before the first section, a panel still resolving) so the
    // Highlight never drops out, and assign only when it actually moved: a fresh array invalidates every item's
    // Active state and makes the slide indicator remeasure the whole list on the next tick, which reads layout
    if (newVisibleIds.length > 0 && !checkIsSameOrder(newVisibleIds, visibleIds.value))
      visibleIds.value = newVisibleIds;
  };
  const previousSectionIds = shallowRef<string[]>([]);
  const resolveSections = () => {
    const newSectionIds = toValue(sectionIds);
    const hasSectionIdsChanged = !checkIsSameOrder(newSectionIds, previousSectionIds.value);
    // Copied, not aliased: a caller passing a ref it mutates in place would otherwise hand the same array to
    // Both sides of this comparison, and the change would read as no change at all
    previousSectionIds.value = [...newSectionIds];

    documentBody.value = window.document.body;
    if (containerId) container.value = window.document.getElementById(containerId) ?? undefined;

    const newSections = newSectionIds.flatMap((id) => {
      const element = window.document.getElementById(id);
      return element ? [element] : [];
    });
    if (hasSectionIdsChanged) visibleIds.value = [];
    if (checkIsSameOrder(newSections, sections.value) && !hasSectionIdsChanged) return;

    sections.value = newSections;
    updateVisibleIds();
  };
  // After render, so the sections the page rendered are in the document, and again whenever the ids change, deep
  // Because a caller may mutate its array in place. The first resolve waits for mount, since there is no document to
  // Resolve against during SSR
  const { trigger } = watchTriggerable(
    () => toValue(sectionIds),
    () => {
      resolveSections();
    },
    { deep: true, flush: "post" },
  );
  onMounted(() => {
    trigger();
  });
  // Sections that arrive later than this composable does: a settings panel resolving its Suspense, a card
  // Rendering behind a skeleton. Nothing else would ever look for them again, and an id that resolves to no
  // Element is simply absent from the set rather than an error, so the sidebar would sit on a stale highlight
  useMutationObserver(
    documentBody,
    () => {
      resolveSections();
    },
    { childList: true, subtree: true },
  );
  useIntersectionObserver(
    sections,
    () => {
      updateVisibleIds();
    },
    { root: container, rootMargin: () => (container.value ? "0px" : `-${getViewportBounds().top}px 0px 0px 0px`) },
  );
  // The observer reports a section crossing the viewport's edges, never the edges themselves moving — and a resize
  // Moves the bottom one, which is half of what decides the set.
  //
  // `scrollend` covers the observer's other blind spot: an anchor stops with its section resting exactly on the top
  // Line, an arrival the observer never sees, because the section approaches that line from below and never
  // Crosses it. The last crossing before it is the previous section leaving, which would otherwise leave a
  // Clicked link highlighting the section above the one it named
  useEventListener(
    ["resize", "scrollend"],
    () => {
      updateVisibleIds();
    },
    { passive: true },
  );
  // A panel scrolls itself, and its scrollend never reaches the window
  useEventListener(
    container,
    "scrollend",
    () => {
      updateVisibleIds();
    },
    { passive: true },
  );
  return visibleIds;
};
