// @vitest-environment nuxt
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import ResourceSurveyCollection from "#src/components/Resource/Survey/Collection.vue";
import { describe, expect, test } from "vitest";

describe("resourceSurveyCollection", () => {
  // The store hands its settings over as a reactive proxy and structuredClone refuses to clone one, so an
  // Immediate sync useCloned running during setup throws and takes the whole Overview blade down with it
  test("mounts against the store's reactive settings", async () => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(ResourceSurveyCollection);

    expect(component.find(`[role="switch"]`).exists()).toBe(true);
  });
});
