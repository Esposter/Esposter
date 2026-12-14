// @vitest-environment nuxt
import type { ResourceListPage } from "#shared/models/resource/ResourceListPage";
import type { VueWrapper } from "@vue/test-utils";

import { ButtonTarget } from "#shared/models/pageBuilder/ButtonTarget";
import { HtmlTag } from "#shared/models/pageBuilder/HtmlTag";
import { PageBuilderDevice } from "#shared/models/pageBuilder/PageBuilderDevice";
import { StyleBreakpoint } from "#shared/models/pageBuilder/StyleBreakpoint";
import { StyleState } from "#shared/models/pageBuilder/StyleState";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { DEVICE_WIDTH_MAP } from "#shared/services/pageBuilder/constants";
import {
  TEST_ID,
  TEST_LABEL,
  TEST_OTHER_ID,
  TEST_ROOT,
  TEST_SURVEY_ID,
  TEST_URL,
} from "#shared/services/pageBuilder/constants.test";
import {
  createTestSurveyInviteNode,
  createTestTextNode,
  TEST_GREY_RGB_VALUE,
} from "#shared/services/pageBuilder/critique/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderEditor from "#src/components/PageBuilder/Editor.vue";
import { UiDialogPlacement } from "#src/models/ui/UiDialogPlacement";
import { findSheet } from "#src/services/editor/findSheet.test";
import { WEBPAGE_NODE_TYPE_TITLE_MAP, WEBPAGE_PALETTE_CATEGORIES } from "#src/services/pageBuilder/constants";
import {
  TEST_NESTED_TEXT_ID,
  TEST_ROOT_TEXT_ID,
  TEST_SECTION_ID,
  TEST_TEXT_CONTENT,
} from "#src/services/pageBuilder/constants.test";
import { PAGE_BUILDER_REGION_ID_MAP, PAGE_BUILDER_REGION_NAME_MAP } from "#src/services/pageBuilder/pageBuilderLayout";
import { parseClipboardNodes } from "#src/services/pageBuilder/serializeClipboardNodes";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { RESOURCE_AUTOSAVE_DEBOUNCE_MS } from "#src/services/resource/constants";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { createEmptyPage } from "@esposter/db-schema";
import { takeOne } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from "vitest";

// The editor's keys are bound on the page's window, so a key is pressed on the element that has focus and bubbles up to
// It
const pressKey = (init: KeyboardEventInit, target: EventTarget = document.body) => {
  target.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, ...init }));
  return nextTick();
};
// The editor takes Enter on its own root, which a key pressed on the mount's host never reaches, so Enter is
// Pressed there
const editorRoot = (component: Pick<VueWrapper, "element">) => {
  const root = component.element.firstElementChild;
  if (!root) throw new Error("The editor draws no root");

  return root;
};
// The frame's keys stop at its document, as an iframe's do, so the one the canvas forwards is the only copy the window
// Gets
const stopAtFrame = (event: KeyboardEvent) => {
  event.stopPropagation();
};
// The size class is read from the display composable, so a test says how small the window is before the editor mounts
const display = vi.hoisted(() => ({ isCompact: false, isMobile: false }));
vi.mock(import("#src/composables/ui/useUiDisplay"), async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useUiDisplay: () => ({
      ...actual.useUiDisplay(),
      isMobile: shallowRef(display.isMobile),
      xs: shallowRef(display.isCompact),
    }),
  };
});

describe("pageBuilderEditor", () => {
  const { trpcMsw } = setupMswTrpc();
  // The settings tabs are the inspector's, which the layout names by its region's name
  const settingsTabs = `[role="tablist"][aria-label="${PAGE_BUILDER_REGION_NAME_MAP[PAGE_BUILDER_REGION_ID_MAP.Inspector]}"] [role="tab"]`;
  const problemRows = '[role="dialog"] button';
  // The canvas hears its keys on the document its content is drawn in, which happy-dom gives the iframe no page for, so
  // The frame is drawn as its own slot in the app's document, where a key pressed on the canvas reaches its listener
  const FrameStub = defineComponent(
    (_props, { slots }) =>
      () =>
        h("div", slots.default?.()),
  );

  beforeEach(() => {
    display.isCompact = false;
    display.isMobile = false;
    localStorage.clear();
    trpcMsw.survey.readResources.query(() => createEmptyPage());
  });

  // Real timers are back before the mock server's own afterEach waits on one, which hooks registered later run ahead
  // Of. No global is unstubbed here: the mock server stubs fetch and Headers in its beforeAll. Unstubbing every global
  // Would restore the real fetch, so each later request would miss the mock and hang
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test("the editor draws the palette, the canvas and the content panel", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        {
          props: {
            children: [
              {
                props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_NESTED_TEXT_ID },
                type: WebpageNodeType.Text,
              },
            ],
            elementId: "",
            id: TEST_SECTION_ID,
            tag: HtmlTag.Section,
          },
          type: WebpageNodeType.Section,
        },
      ],
      root: TEST_ROOT,
    });

    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    expect(component.findAll("button[aria-expanded]").map((heading) => heading.text())).toStrictEqual(
      WEBPAGE_PALETTE_CATEGORIES.map(({ category }) => category),
    );
    expect(component.find("iframe").exists()).toBe(true);
  });

  test("a node selection offers Content and Style only", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);

    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    expect(component.findAll(settingsTabs).map((tab) => tab.text())).toStrictEqual(["Content", "Style"]);
  });

  test("nothing selected offers Page and Theme, and the Check tab is gone", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    setDocument(resourceId, webpageKind, { content: [], root: TEST_ROOT });

    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    expect(component.findAll(settingsTabs).map((tab) => tab.text())).toStrictEqual(["Page", "Theme"]);
    expect(component.findAll('[role="tab"]').map((tab) => tab.text())).toStrictEqual([
      "Blocks",
      "Layers",
      "Page",
      "Theme",
    ]);
  });

  test("the device toggle sets the frame's device", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setDevice, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    setDevice(resourceId, PageBuilderDevice.Desktop);
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    const mobile = component.findAll('[role="radio"]').find((option) => option.text() === "Mobile");
    await mobile?.trigger("click");
    await flushPromises();

    expect(mobile?.attributes("aria-checked")).toBe("true");
    expect(component.get("iframe").element.style.width).toBe(`${DEVICE_WIDTH_MAP[PageBuilderDevice.Mobile]}px`);
  });

  test("a compact window opens the inspector as a sheet", async () => {
    expect.hasAssertions();

    display.isCompact = true;
    display.isMobile = true;
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });
    const inspector = findSheet(component, PAGE_BUILDER_REGION_NAME_MAP[PAGE_BUILDER_REGION_ID_MAP.Inspector]);

    expect(inspector?.element.open).toBe(false);

    const settingsButton = component
      .findAll("button")
      .find((button) => button.text() === PAGE_BUILDER_REGION_NAME_MAP[PAGE_BUILDER_REGION_ID_MAP.Inspector]);
    await settingsButton?.trigger("click");
    await flushPromises();

    expect(inspector?.element.open).toBe(true);
    expect(component.find("iframe").exists()).toBe(true);
  });

  test("a medium window opens the inspector as an end drawer", async () => {
    expect.hasAssertions();

    display.isMobile = true;
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });
    const inspector = component.get<HTMLDialogElement>(`dialog[data-placement="${UiDialogPlacement.DrawerEnd}"]`);

    expect(inspector.element.open).toBe(false);

    const settingsButton = component
      .findAll("button")
      .find((button) => button.text() === PAGE_BUILDER_REGION_NAME_MAP[PAGE_BUILDER_REGION_ID_MAP.Inspector]);
    await settingsButton?.trigger("click");
    await flushPromises();

    expect(inspector.element.open).toBe(true);
    expect(component.find("iframe").exists()).toBe(true);
  });

  test("a critique finding is a warning in the problems surface", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        createTestTextNode(TEST_OTHER_ID, {
          [StyleBreakpoint.Base]: { [StyleState.Default]: { color: TEST_GREY_RGB_VALUE } },
        }),
      ],
      root: TEST_ROOT,
    });

    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    expect(component.findAll(problemRows).map((row) => row.text())).toStrictEqual([
      "Text Contrast 1.61 to 1, under the 4.5 to 1 a text needs",
    ]);
  });

  test("choosing a finding in the problems surface selects the node it names", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        createTestTextNode(TEST_OTHER_ID, {
          [StyleBreakpoint.Base]: { [StyleState.Default]: { color: TEST_GREY_RGB_VALUE } },
        }),
      ],
      root: TEST_ROOT,
    });
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await takeOne(component.findAll(problemRows)).trigger("click");

    expect(getSelectedNodeId(resourceId)).toBe(TEST_OTHER_ID);
  });

  test("an unsaved edit changes the findings", async () => {
    expect.hasAssertions();

    // The findings settle on the autosave's cadence, so the test moves the clock past it rather than waiting for it
    // The findings debounce is counted by the clock
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, { content: [createTestTextNode(TEST_OTHER_ID, {})], root: TEST_ROOT });
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });
    const findingsBeforeEdit = component.findAll(problemRows).map((row) => row.text());
    setDocument(resourceId, webpageKind, {
      content: [
        createTestTextNode(TEST_OTHER_ID, {
          [StyleBreakpoint.Base]: { [StyleState.Default]: { color: TEST_GREY_RGB_VALUE } },
        }),
      ],
      root: TEST_ROOT,
    });
    await vi.advanceTimersByTimeAsync(RESOURCE_AUTOSAVE_DEBOUNCE_MS);
    await flushPromises();

    expect(findingsBeforeEdit).toStrictEqual([]);
    expect(component.findAll(problemRows).map((row) => row.text())).toStrictEqual([
      "Text Contrast 1.61 to 1, under the 4.5 to 1 a text needs",
    ]);
  });

  test("an invite to an unpublished survey is reported", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    const { promise: surveyListRead, resolve: completeSurveyListRead } = Promise.withResolvers<void>();
    trpcMsw.survey.readResources.query(() => {
      completeSurveyListRead();
      return createEmptyPage();
    });

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [createTestSurveyInviteNode(TEST_OTHER_ID, TEST_SURVEY_ID)],
      root: TEST_ROOT,
    });
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    // The survey list is read through the mock server, so the invite reads as unchecked until its answer arrives.
    // The test waits on the list's read, then on its render
    await surveyListRead;
    await flushPromises();

    expect(component.findAll(problemRows).map((row) => row.text())).toStrictEqual([
      "Survey invite Invite to a survey with no published version",
    ]);
  });

  test("a document with no survey invite reads no survey list", async () => {
    expect.hasAssertions();

    const readResources = vi.fn<() => ResourceListPage>(() => createEmptyPage());
    trpcMsw.survey.readResources.query(readResources);
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, { content: [createTestTextNode(TEST_OTHER_ID, {})], root: TEST_ROOT });
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });
    await flushPromises();

    expect(readResources).not.toHaveBeenCalled();
    expect(component.findAll(problemRows)).toHaveLength(0);
  });

  test("a block can be moved with the keyboard alone", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_OTHER_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await pressKey({ altKey: true, key: "ArrowDown" });

    expect(getDocument(resourceId)?.content.map(({ props }) => props.id)).toStrictEqual([
      TEST_OTHER_ID,
      TEST_ROOT_TEXT_ID,
    ]);
  });

  test("delete removes the selected node", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_OTHER_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await pressKey({ key: "Delete" });

    expect(getDocument(resourceId)?.content.map(({ props }) => props.id)).toStrictEqual([TEST_OTHER_ID]);
  });

  test("a key typed into a text field is no edit key", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_OTHER_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });
    const input = document.createElement("input");
    document.body.append(input);
    onTestFinished(() => {
      input.remove();
    });
    input.focus();

    await pressKey({ key: "Delete" }, input);

    expect(getDocument(resourceId)?.content.map(({ props }) => props.id)).toStrictEqual([
      TEST_ROOT_TEXT_ID,
      TEST_OTHER_ID,
    ]);
  });

  test("a move announces its result in the live region", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_OTHER_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await pressKey({ altKey: true, key: "ArrowDown" });
    await nextTick();

    expect(component.get('[role="status"]').text()).toBe(
      `Moved ${WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Text]} 2 to position 2 of 2 in The page`,
    );
  });

  test("enter edits a selected text node in place", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getEditingNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await pressKey({ key: "Enter" }, editorRoot(component));

    expect(getEditingNodeId(resourceId)).toBe(TEST_ROOT_TEXT_ID);
  });

  test("enter does nothing on a button", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getEditingNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        {
          props: { elementId: "", href: TEST_URL, id: TEST_ID, label: TEST_LABEL, target: ButtonTarget.SameTab },
          type: WebpageNodeType.Button,
        },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await pressKey({ key: "Enter" }, editorRoot(component));

    expect(getEditingNodeId(resourceId)).toBe("");
  });

  test("enter on a focused button activates it rather than editing the selected text", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getEditingNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await component.get("button").trigger("keydown", { key: "Enter" });

    expect(getEditingNodeId(resourceId)).toBe("");
  });

  test("enter on a button in the canvas frame activates it rather than editing the selected text", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getEditingNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, {
      attachTo: document.body,
      global: { stubs: { PageBuilderCanvasFrame: FrameStub } },
      props: { kind: webpageKind, resourceId },
    });
    const button = document.createElement("button");
    component.get('[aria-label="Canvas of the page"]').element.append(button);

    await pressKey({ key: "Enter" }, button);

    expect(getEditingNodeId(resourceId)).toBe("");
  });

  test("leaving a text edit focuses the node's row in the layers tree", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setEditingNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, {
      attachTo: document.body,
      props: { kind: webpageKind, resourceId },
    });
    setEditingNodeId(resourceId, TEST_ROOT_TEXT_ID);
    await nextTick();

    setEditingNodeId(resourceId, "");
    // The tree is shown on one tick and its row focused on the next. Waiting on the page instead would let the canvas
    // Frame finish loading, and happy-dom then strands the nodes teleported into it when the editor unmounts
    await nextTick();
    await nextTick();

    expect(document.activeElement).toBe(component.get(`[data-item-id="${TEST_ROOT_TEXT_ID}"]`).element);

    component.unmount();
  });

  test("a keydown forwarded from the canvas deletes the selected node", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_OTHER_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, {
      attachTo: document.body,
      global: { stubs: { PageBuilderCanvasFrame: FrameStub } },
      props: { kind: webpageKind, resourceId },
    });

    // A key in an iframe never reaches the window that holds it, so the window hears only the copy the canvas forwards
    document.addEventListener("keydown", stopAtFrame);
    onTestFinished(() => {
      document.removeEventListener("keydown", stopAtFrame);
    });

    await pressKey({ key: "Delete" }, component.get('[aria-label="Canvas of the page"]').element);

    expect(getDocument(resourceId)?.content.map(({ props }) => props.id)).toStrictEqual([TEST_OTHER_ID]);
  });

  test("a keydown forwarded from the canvas starts a text edit on enter", async () => {
    expect.hasAssertions();

    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { getEditingNodeId, setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    const component = await mountSuspendedInHost(PageBuilderEditor, {
      attachTo: document.body,
      global: { stubs: { PageBuilderCanvasFrame: FrameStub } },
      props: { kind: webpageKind, resourceId },
    });

    await pressKey({ key: "Enter" }, component.get('[aria-label="Canvas of the page"]').element);

    expect(getEditingNodeId(resourceId)).toBe(TEST_ROOT_TEXT_ID);
  });

  test("ctrl C copies the selected node to the clipboard", async () => {
    expect.hasAssertions();

    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, {
      content: [
        { props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_ROOT_TEXT_ID }, type: WebpageNodeType.Text },
      ],
      root: TEST_ROOT,
    });
    setSelectedNodeId(resourceId, TEST_ROOT_TEXT_ID);
    await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    await pressKey({ ctrlKey: true, key: "c" });

    expect(
      writeText.mock.calls.map(([text]) => parseClipboardNodes(webpageKind, text)?.nodes.map(({ props }) => props.id)),
    ).toStrictEqual([[TEST_ROOT_TEXT_ID]]);
  });

  test("an empty page shows its empty state instead of the canvas", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;

    const resourceId = v7();
    setDocument(resourceId, webpageKind, { content: [], root: TEST_ROOT });

    const component = await mountSuspendedInHost(PageBuilderEditor, { props: { kind: webpageKind, resourceId } });

    expect(component.find("iframe").exists()).toBe(false);
    expect(component.findAll("p").map((paragraph) => paragraph.text())).toStrictEqual([
      "This page is empty",
      "Add a block from the palette on the left to start.",
    ]);
  });
});
