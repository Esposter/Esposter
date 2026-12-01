import { getResultAsync, getSynchronizedFunction, noop } from "@esposter/shared";

interface UseDocumentPictureInPictureOptions {
  height?: number;
  width?: number;
}

const checkIsStyleNode = (node: Node): node is HTMLLinkElement | HTMLStyleElement =>
  node instanceof HTMLStyleElement || (node instanceof HTMLLinkElement && node.rel === "stylesheet");
// Resolves once the re-linked sheet has loaded (or errored, so one bad sheet can't stall forever)
// So callers can await every sheet before revealing content and avoid a flash of unstyled content.
const relinkStyleSheet = (target: Window, styleSheet: CSSStyleSheet) =>
  new Promise<void>((resolve) => {
    if (!styleSheet.href) {
      resolve();
      return;
    }
    const link = target.document.createElement("link");
    link.rel = "stylesheet";
    if (styleSheet.media.mediaText) link.media = styleSheet.media.mediaText;
    link.href = styleSheet.href;
    const settle = () => {
      resolve();
    };
    link.addEventListener("load", settle, { once: true });
    link.addEventListener("error", settle, { once: true });
    target.document.head.append(link);
  });
// Linked sheets (those with an href) are re-linked, not inlined: their relative url(...) — e.g.
// The MDI @font-face — resolve against the CSS file's location, which inlining cssText into the
// PiP document would break (urls would resolve against the PiP base and 404 to index.html).
// Sheets without an href (Vue's scoped styles, UnoCSS runtime injected via insertRule, whose <style>
// `textContent` is empty) are rebuilt from their CSSOM rules so those rules carry over. These are
// Always inline <style>/constructed sheets, i.e. same-origin, so cssRules never throws.
const cloneStyleSheet = (target: Window, styleSheet: CSSStyleSheet) => {
  if (styleSheet.href) return relinkStyleSheet(target, styleSheet);
  const style = target.document.createElement("style");
  if (styleSheet.media.mediaText) style.media = styleSheet.media.mediaText;
  style.textContent = Array.from(styleSheet.cssRules, (rule) => rule.cssText).join("\n");
  target.document.head.append(style);
  return Promise.resolve();
};

export const useDocumentPictureInPicture = (options: UseDocumentPictureInPictureOptions = {}) => {
  const isSupported = useSupported(() => "documentPictureInPicture" in window);
  const pictureInPictureWindow = shallowRef<Window>();
  let styleObserver: MutationObserver | undefined;
  let isDisposed = false;
  const bridgeStyles = async (target: Window) => {
    const pendingSheets = [
      ...Array.from(window.document.styleSheets, (styleSheet) => cloneStyleSheet(target, styleSheet)),
      ...Array.from(window.document.adoptedStyleSheets, (styleSheet) => cloneStyleSheet(target, styleSheet)),
    ];
    // The root's attributes carry the theme: its class and style, and the data attributes the library's tokens and
    // Surface rules are keyed on: the mode, the design style and the readable-text setting
    for (const { name, value } of window.document.documentElement.attributes)
      target.document.documentElement.setAttribute(name, value);
    // The fresh PiP document has no layout height, so size-full content would collapse.
    target.document.documentElement.style.height = "100%";
    target.document.body.style.height = "100%";
    target.document.body.style.margin = "0";
    // Mirror late-added stylesheets (UnoCSS dev-time runtime injection) into the PiP document.
    styleObserver = new MutationObserver(
      getSynchronizedFunction((mutations) =>
        getResultAsync(async () => {
          for (const mutation of mutations)
            for (const node of mutation.addedNodes)
              /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- Order is the contract: sheets are cloned
                 in the order they were added, so the cascade matches the source document */
              if (checkIsStyleNode(node) && node.sheet) await cloneStyleSheet(target, node.sheet);
        }).match(noop, console.error),
      ),
    );
    styleObserver.observe(window.document.head, { childList: true });
    // Wait for re-linked sheets to finish loading so content isn't revealed before its CSS (FOUC).
    await Promise.all(pendingSheets);
  };
  const close = () => {
    styleObserver?.disconnect();
    styleObserver = undefined;
    pictureInPictureWindow.value?.close();
    pictureInPictureWindow.value = undefined;
  };
  const open = async () => {
    if (!isSupported.value || pictureInPictureWindow.value) return;
    await getResultAsync(() => window.documentPictureInPicture.requestWindow(options)).match(async (target) => {
      // Once its owner is gone nothing is left to close a window, so it is closed rather than bridged or surfaced
      if (isDisposed) {
        target.close();
        return;
      }
      target.addEventListener(
        "pagehide",
        () => {
          close();
        },
        { once: true },
      );
      await bridgeStyles(target);
      // The owner may have been disposed while the stylesheets loaded, and the window may have been closed meanwhile;
      // Neither case surfaces a dead window
      if (isDisposed) target.close();
      else if (!target.closed) pictureInPictureWindow.value = target;
    }, noop);
  };

  tryOnScopeDispose(() => {
    isDisposed = true;
    close();
  });

  return { close, isSupported, open, pictureInPictureWindow };
};
