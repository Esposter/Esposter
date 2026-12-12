// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import AppBreadcrumbs from "#src/components/App/Breadcrumbs.vue";
import { NavigationTrailPage } from "#src/models/shared/NavigationTrailPage";
import { RESOURCE_EXPLORER_DISPLAY_NAME } from "#src/services/resource/constants";
import { useNavigationTrailStore } from "#src/store/navigationTrail";
import { RoutePath } from "@esposter/shared";
import { mockNuxtImport } from "@nuxt/test-utils/runtime";
import { describe, expect, test, vi } from "vitest";
import { RouterLink } from "vue-router";

// `mountSuspended`'s `route` reaches the router that resolves the links, not the `useRoute()` the guard against
// Linking to the current page reads — so the path under test is set here
const { currentRoute } = vi.hoisted(() => ({ currentRoute: { matched: [], path: "" } }));

mockNuxtImport("useRoute", () => () => currentRoute);

const readCrumbs = (element: Element) =>
  Array.from(element.querySelectorAll("nav a"), (crumb) => crumb.textContent?.trim());

// A crumb is a real link, so the trail needs the real RouterLink — mountSuspended otherwise swaps in a stub
const mountBreadcrumbs = (route: string, trail: NavigationTrailPage[]) => {
  const navigationTrailStore = useNavigationTrailStore();
  const { setTrail } = navigationTrailStore;
  setTrail(trail);
  currentRoute.path = route;
  return mountSuspendedInHost(AppBreadcrumbs, { global: { components: { RouterLink } }, route });
};

describe("appBreadcrumbs", () => {
  test("leads a page reached with no trail behind it with the hub alone", async () => {
    expect.hasAssertions();

    const component = await mountBreadcrumbs(RoutePath.ResourceExplorerAll, []);

    expect(readCrumbs(component.element)).toStrictEqual([RESOURCE_EXPLORER_DISPLAY_NAME]);
  });

  test("does not repeat the hub a trail already carries", async () => {
    expect.hasAssertions();

    const component = await mountBreadcrumbs(RoutePath.ResourceExplorerAll, [NavigationTrailPage.Resources]);

    expect(readCrumbs(component.element)).toStrictEqual([RESOURCE_EXPLORER_DISPLAY_NAME]);
  });

  // The page you are on is the title, never a crumb — and the hub is the one crumb that could link to itself
  test("renders nothing on the hub itself", async () => {
    expect.hasAssertions();

    const component = await mountBreadcrumbs(RoutePath.ResourceExplorer, []);

    expect(component.find("nav").exists()).toBe(false);
  });
});
