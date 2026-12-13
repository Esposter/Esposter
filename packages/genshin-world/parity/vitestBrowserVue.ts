// @TODO: https://github.com/vuejs/test-utils/pull/3065 — drop the flag once a released test-utils mounts a native
// Vapor root (task 7.4)
import type { GlobalMountOptions } from "@vue/test-utils";

import { mount } from "@vue/test-utils";
import { beforeEach } from "vitest";
import { cleanup as cleanupVirtualDom, render as renderVirtualDom } from "vitest-browser-vue/pure";
import { page, server, utils } from "vitest/browser";

export { config } from "vitest-browser-vue/pure";
// Vitest serves this file inside its pre-bundle of `vitest-browser-vue`, so after editing it clear the package's
// `node_modules/.vite/vitest`, or the run keeps the old copy

type Render = typeof renderVirtualDom;
type RenderOptions = Parameters<Render>[1];
// The Vapor mount takes global options with its own directive type, which a virtual-DOM directive is not
type VaporGlobal = Pick<GlobalMountOptions, "components" | "config" | "plugins" | "provide">;

interface VaporRender {
  container: HTMLElement;
  isContainerOwned: boolean;
  unmount: () => void;
}

// The browser suites' `vitest-browser-vue`, by an alias in the browser configuration. The library's render unwraps the
// Element the virtual-DOM mount adds around a component, which a Vapor wrapper does not have, and the preview of the
// Test utilities mounts a Vapor root only with `experimentalVapor`. So a Vapor root is mounted here, into a container
// As the library makes it, and every other component goes to the library's own render
// @TODO: no upstream issue — render reads `wrapper.parentElement`, which a Vapor wrapper lacks (vitest-browser-vue)
const vaporRenders = new Set<VaporRender>();
let nextTestId = 0;
const ensureTestIdAttribute = (element: HTMLElement) => {
  // Vitest resolves the attribute to `data-testid` when the configuration leaves it unset
  const attribute = server.config.browser.locators.testIdAttribute ?? "data-testid";
  if (!element.hasAttribute(attribute)) element.setAttribute(attribute, `__vitest_${nextTestId++}__`);
};
const checkIsVapor = (component: unknown) =>
  ((typeof component === "object" && component !== null) || typeof component === "function") &&
  Reflect.get(component, "__vapor") === true;
const renderVapor = (
  component: unknown,
  {
    attrs = {},
    baseElement: customBaseElement,
    container: customContainer,
    global = {},
    props = {},
  }: RenderOptions = {},
) => {
  const baseElement = customBaseElement ?? customContainer ?? window.document.body;
  const container = customContainer ?? window.document.createElement("div");
  if (!customContainer) baseElement.append(container);
  ensureTestIdAttribute(baseElement);
  ensureTestIdAttribute(container);
  const vaporGlobal: VaporGlobal = global;
  const wrapper = mount(component, { attachTo: container, attrs, experimentalVapor: true, global: vaporGlobal, props });
  // The mount appends its own element to the container last, and the virtual-DOM render unwraps that element. A Vapor
  // Root is unwrapped here too, or the screen sits under an auto-height box, which takes the screen's and its canvas's
  // Percentage heights to nothing, so a canvas reads no area
  const mountElement = container.lastElementChild;
  if (mountElement) mountElement.replaceWith(...mountElement.childNodes);
  const vaporRender: VaporRender = {
    container,
    isContainerOwned: customContainer === undefined,
    unmount: () => {
      wrapper.unmount();
    },
  };
  vaporRenders.add(vaporRender);

  return Promise.resolve({
    baseElement,
    container,
    debug: (...parameters: Parameters<typeof utils.debug>) => {
      utils.debug(...parameters);
    },
    emitted: wrapper.emitted.bind(wrapper),
    locator: page.elementLocator(container),
    rerender: async (newProps: Record<string, unknown>) => {
      await wrapper.setProps(newProps);
    },
    unmount: async () => {
      vaporRender.unmount();
      await Promise.resolve();
    },
    ...utils.getElementLocatorSelectors(baseElement),
  });
};

const renderFromLibrary = (component: unknown, options?: RenderOptions) =>
  checkIsVapor(component) ? renderVapor(component, options) : renderVirtualDom(component, options);
// The library's render types its props from the component, which the Vapor mount's props do not share, so the Vapor
// Path is typed to what it returns, and the library's own type is asserted where page.extend reads the export
/* oxlint-disable-next-line typescript/no-unsafe-type-assertion -- limit: the library's generic render cannot name
the Vapor mount's props */
export const render = renderFromLibrary as Render;
export const cleanup = () => {
  cleanupVirtualDom();
  for (const { container, isContainerOwned, unmount } of vaporRenders) {
    unmount();
    if (isContainerOwned) container.remove();
  }
  vaporRenders.clear();
};

page.extend({ render, [Symbol.for("vitest:component-cleanup")]: cleanup });

beforeEach(() => {
  cleanup();
});
