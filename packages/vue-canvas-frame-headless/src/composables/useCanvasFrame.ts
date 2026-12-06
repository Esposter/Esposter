import type { ComputedRef, MaybeRefOrGetter, Ref } from "vue";

import { getFrameScale } from "#src/services/getFrameScale";
import { getFrameWidth } from "#src/services/getFrameWidth";
import { computed, onMounted, onScopeDispose, shallowRef, toValue, watch } from "vue";

export const useCanvasFrame = ({
  css,
  frame,
  isFill,
  pane,
  width,
}: {
  css: MaybeRefOrGetter<string>;
  frame: Ref<HTMLIFrameElement | null | undefined>;
  isFill?: MaybeRefOrGetter<boolean>;
  pane: Ref<HTMLElement | null | undefined>;
  width: MaybeRefOrGetter<number>;
}): {
  frameBody: ComputedRef<HTMLElement | undefined>;
  frameStyle: ComputedRef<Record<string, string>>;
  loaded: Promise<void>;
} => {
  const { promise: loaded, resolve: resolveLoaded } = Promise.withResolvers<void>();
  const frameDocument = shallowRef<Document>();
  const frameStyleSheet = shallowRef<CSSStyleSheet>();
  const paneHeight = shallowRef(0);
  const paneWidth = shallowRef(0);
  const frameBody = computed(() => frameDocument.value?.body);
  const frameWidth = computed(() =>
    getFrameWidth({ isFill: toValue(isFill ?? false), paneWidth: paneWidth.value, width: toValue(width) }),
  );
  const frameScale = computed(() => getFrameScale(paneWidth.value, frameWidth.value));
  const frameStyle = computed(() => ({
    height: `${paneHeight.value / frameScale.value}px`,
    transform: `scale(${frameScale.value})`,
    transformOrigin: "0 0",
    width: `${frameWidth.value}px`,
  }));

  const updatePaneSize = (paneElement: HTMLElement): void => {
    paneWidth.value = paneElement.clientWidth;
    paneHeight.value = paneElement.clientHeight;
  };
  let resizeObserver: ResizeObserver | undefined;
  onMounted(() => {
    const paneElement = pane.value;
    if (!paneElement) return;
    updatePaneSize(paneElement);
    resizeObserver = new ResizeObserver(() => {
      updatePaneSize(paneElement);
    });
    resizeObserver.observe(paneElement);
  });
  onScopeDispose(() => resizeObserver?.disconnect());

  const onLoad = (): void => {
    const contentWindow = frame.value?.contentWindow;
    const contentDocument = frame.value?.contentDocument;
    if (!contentWindow || !contentDocument) return;
    // A sheet adopted into a document must be constructed in that document's realm, which the window's own type omits
    /* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the DOM lib declares the frame's
       constructors on `typeof globalThis` alone, and its `Window` omits them, so the frame's window is asserted to
       both */
    const frameRealm = contentWindow as typeof globalThis & Window;
    const styleSheet = new frameRealm.CSSStyleSheet();
    contentDocument.adoptedStyleSheets = [styleSheet];
    frameStyleSheet.value = styleSheet;
    frameDocument.value = contentDocument;
    resolveLoaded();
  };
  // Attached synchronously, so the load that follows the frame's insertion is never missed
  watch(
    frame,
    (frameElement, _previousFrameElement, onCleanup) => {
      frameElement?.addEventListener("load", onLoad);
      onCleanup(() => {
        frameElement?.removeEventListener("load", onLoad);
      });
    },
    { flush: "sync", immediate: true },
  );
  // The page's css is replaced at most once per animation frame, so a burst of style patches writes the sheet once
  watch([frameStyleSheet, () => toValue(css)], ([styleSheet, cssText], _previous, onCleanup) => {
    const styleFrame = requestAnimationFrame(() => styleSheet?.replaceSync(cssText));
    onCleanup(() => {
      cancelAnimationFrame(styleFrame);
    });
  });

  return { frameBody, frameStyle, loaded };
};
