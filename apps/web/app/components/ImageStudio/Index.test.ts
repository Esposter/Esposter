// @vitest-environment happy-dom
import ImageStudio from "#src/components/ImageStudio/Index.vue";
import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, test } from "vitest";

describe("imageStudio", () => {
  test("a browser without WebGPU sees the unsupported notice", async () => {
    expect.hasAssertions();

    // The test browser has no navigator.gpu, as a browser without WebGPU has none
    const component = mount(ImageStudio);
    await flushPromises();

    expect(component.text()).toContain("WebGPU");
    expect(component.text()).toContain("Chrome");
    expect(component.text()).toContain("Edge");
    expect(component.text()).not.toContain("Download");
  });
});
