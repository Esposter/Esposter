import type { VueWrapper } from "@vue/test-utils";
import type { VNodeChild } from "vue";

import { useCanvasFrame } from "#src/composables/useCanvasFrame";
import { CANVAS_FRAME_SRCDOC } from "#src/services/constants";
import { mount } from "@vue/test-utils";
import { describe, expect, onTestFinished, test, vi } from "vitest";
import { defineComponent, h, nextTick, shallowRef, Teleport } from "vue";

describe(useCanvasFrame, () => {
  // A frame in a fixed-size pane, with the page's markup teleported into the frame's body from the default slot
  const CanvasFrameTest = defineComponent({
    props: {
      css: { default: "", type: String },
      isFill: { default: false, type: Boolean },
      paneWidth: { required: true, type: Number },
      width: { required: true, type: Number },
    },
    render() {
      return h("div", { style: { height: "400px", width: `${this.paneWidth}px` } }, [
        h("div", { ref: "pane", style: { height: "100%", width: "100%" } }, [
          h("iframe", {
            ref: "frame",
            sandbox: "allow-same-origin",
            srcdoc: CANVAS_FRAME_SRCDOC,
            style: [{ border: "0" }, this.frameStyle],
          }),
          this.frameBody ? h(Teleport, { to: this.frameBody }, this.$slots.default?.() ?? []) : undefined,
        ]),
      ]);
    },
    setup(props) {
      const frame = shallowRef<HTMLIFrameElement>();
      const pane = shallowRef<HTMLElement>();
      const { frameBody, frameStyle } = useCanvasFrame({
        css: () => props.css,
        frame,
        isFill: () => props.isFill,
        pane,
        width: () => props.width,
      });
      return { frame, frameBody, frameStyle, pane };
    },
  });

  // The desktop frame in a narrower pane, which most tests spread and override
  const baseFrameProps = { paneWidth: 600, width: 992 };
  const frameColor = "rgb(255, 0, 0)";
  const tabletWidth = 768;

  const mountCanvasFrame = (
    props: { css?: string; isFill?: boolean; paneWidth: number; width: number },
    slotContent?: () => VNodeChild,
  ): VueWrapper<InstanceType<typeof CanvasFrameTest>> => {
    const wrapper = mount(CanvasFrameTest, {
      attachTo: document.body,
      props,
      ...(slotContent ? { slots: { default: slotContent } } : {}),
    });
    onTestFinished(() => {
      wrapper.unmount();
    });
    return wrapper;
  };

  // Waits for the frame's first load, which the composable's own listener has already run by the time this one fires.
  // Then it waits for the render that load causes, and for the next animation frame.
  // The composable writes the page's css in that frame
  const settleFrame = async (wrapper: VueWrapper<InstanceType<typeof CanvasFrameTest>>): Promise<HTMLIFrameElement> => {
    const frame = wrapper.find("iframe").element;
    await new Promise((resolve) => {
      frame.addEventListener("load", resolve, { once: true });
    });
    await nextTick();
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
    return frame;
  };

  test("a desktop frame is never narrower than its least width", async () => {
    expect.hasAssertions();

    const frame = await settleFrame(mountCanvasFrame({ ...baseFrameProps, isFill: true }));

    expect(frame.contentWindow?.innerWidth).toBe(baseFrameProps.width);
    expect(frame.getBoundingClientRect().width).toBeCloseTo(baseFrameProps.paneWidth, 0);
  });

  test("a tablet frame draws at its fixed width", async () => {
    expect.hasAssertions();

    const frame = await settleFrame(mountCanvasFrame({ isFill: false, paneWidth: 1024, width: tabletWidth }));

    expect(frame.contentWindow?.innerWidth).toBe(tabletWidth);
  });

  test("a page's body style does not restyle the editor", async () => {
    expect.hasAssertions();

    const frame = await settleFrame(
      mountCanvasFrame({ ...baseFrameProps, css: `body { background-color: ${frameColor} }` }),
    );

    expect(frame.contentDocument && getComputedStyle(frame.contentDocument.body).backgroundColor).toBe(frameColor);
    expect(getComputedStyle(document.body).backgroundColor).not.toBe(frameColor);
  });

  test("a script inside a custom HTML block does not run in the canvas", async () => {
    expect.hasAssertions();

    const frame = await settleFrame(
      mountCanvasFrame(baseFrameProps, () =>
        h("div", { innerHTML: "<p>kept</p><script>document.title = 'ran'</script>" }),
      ),
    );

    expect(frame.contentDocument?.title).toBe("");
    expect(frame.contentDocument?.body.querySelector("p")?.textContent).toBe("kept");
  });

  // The sandbox is what keeps an event handler from running, since a script is blocked whichever way it is written
  test("an event handler inside a custom HTML block does not run in the canvas", async () => {
    expect.hasAssertions();

    const frame = await settleFrame(
      mountCanvasFrame(baseFrameProps, () => h("div", { innerHTML: `<img alt="" onerror="document.title = 'ran'">` })),
    );
    frame.contentDocument?.querySelector("img")?.dispatchEvent(new Event("error"));

    expect(frame.contentDocument?.title).toBe("");
  });

  test("listeners from the host still fire inside the frame", async () => {
    expect.hasAssertions();

    const onClick = vi.fn<() => void>();
    const frame = await settleFrame(mountCanvasFrame(baseFrameProps, () => h("button", { onClick })));
    frame.contentDocument?.querySelector("button")?.click();

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
