import { props } from "#src/components/Loading/Teleport/Index.fixture";
import LoadingTeleport from "#src/components/Loading/Teleport/Index.vue";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-vue";

describe("loadingTeleport", () => {
  test("the loading screen shows the land's emblem, its tip and how far it has loaded", async () => {
    expect.hasAssertions();

    const { container } = await render(LoadingTeleport, { props: { ...props, progress: 0.5 } });

    expect(container.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow")).toBe("50");
    expect(container.querySelectorAll(".emblem path")).toHaveLength(props.loadingScreen?.emblemLayers.length ?? 0);
    expect(container.querySelector(".title")?.textContent).toBe(props.loadingScreen?.title);
  });

  test("a jump to land with no screen of its own shows its marks alone", async () => {
    expect.hasAssertions();

    const { container } = await render(LoadingTeleport, { props: { ...props, loadingScreen: undefined } });

    expect(container.querySelector(".emblem")).toBeNull();
    expect(container.textContent).toBe("");
    expect(container.querySelector("[role=progressbar] svg")).not.toBeNull();
  });
});
