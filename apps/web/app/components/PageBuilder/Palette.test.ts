// @vitest-environment nuxt
import type { FrameGeometry } from "#src/models/pageBuilder/FrameGeometry";
import type { DOMWrapper, VueWrapper } from "@vue/test-utils";
import type { BlockNode } from "vue-block-editor-headless";

import { DEFAULT_UI_STYLE } from "#configuration/constants";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { TEST_ID, TEST_OTHER_ID, TEST_ROOT, TEST_THIRD_ID } from "#shared/services/pageBuilder/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderPalette from "#src/components/PageBuilder/Palette.vue";
import { UiIconMeaning } from "#src/models/ui/UiIconMeaning";
import { WEBPAGE_NODE_TYPE_TITLE_MAP } from "#src/services/pageBuilder/constants";
import { TEST_SECTION_ID, TEST_TEXT_CONTENT } from "#src/services/pageBuilder/constants.test";
import { emailKind } from "#src/services/pageBuilder/emailKind";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { UiIconMap } from "#src/services/ui/UiIconMap";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { takeOne } from "@esposter/shared";
import { MjmlNodeType } from "mjml-blocks";
import { v7 } from "uuid";
import { afterEach, assert, describe, expect, test, vi } from "vitest";
import { SurveyNodeType } from "vue-survey-engine-headless";

vi.mock(import("uuid"), async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, v7: vi.fn<() => string>(actual.v7) };
});

const createFrameGeometry = (): FrameGeometry => ({
  checkIsHorizontalOwner: () => false,
  frameRect: { height: 500, left: 0, top: 0, width: 500 },
  getChildRect: () => undefined,
  getNodeIdAt: () => undefined,
  scale: 1,
});

// The icon a drawn item carries, named by the meaning whose icon class it has in the default style
const readIcon = (item: DOMWrapper<Element>) =>
  Object.values(UiIconMeaning).find((meaning) =>
    item.find('[aria-hidden="true"]').element.classList.contains(UiIconMap[DEFAULT_UI_STYLE][meaning]),
  );

// The palette's groups as a reader sees them: each header's title, then the icon and title of each item it holds
const readGroups = (component: Pick<VueWrapper, "findAll">) =>
  component.findAll("section").map((section) => {
    const [header, ...items] = section.findAll("button");
    assert(header);

    return { items: items.map((item) => ({ icon: readIcon(item), title: item.text() })), title: header.text() };
  });

describe("pageBuilderPalette", () => {
  type StartPaletteDrag = (
    type: BlockNode["type"],
    event: PointerEvent,
    getFrameGeometry: () => FrameGeometry | undefined,
  ) => void;
  type StartMergeFieldDrag = (
    columnName: string,
    event: PointerEvent,
    getFrameGeometry: () => FrameGeometry | undefined,
  ) => void;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("a palette click still inserts the block", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;
    setDocument(TEST_ID, webpageKind, { content: [], root: TEST_ROOT });
    const announce = vi.fn<(message: string) => void>();
    const component = await mountSuspendedInHost(PageBuilderPalette, {
      props: { announce, getDocument: () => getDocument(TEST_ID), kind: webpageKind, resourceId: TEST_ID },
    });

    await component
      .findAll("button")
      .find((button) => button.text() === WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Text])
      ?.trigger("click");

    expect(getDocument(TEST_ID)?.content.map(({ type }) => type)).toStrictEqual([WebpageNodeType.Text]);
  });

  test.each([
    { kind: webpageKind, kindName: "webpage" },
    { kind: emailKind, kindName: "email" },
  ])("the $kindName palette lists each block of its categories with its icon and its title", async ({ kind }) => {
    expect.hasAssertions();

    const component = await mountSuspendedInHost(PageBuilderPalette, {
      props: { announce: vi.fn<(message: string) => void>(), getDocument: () => undefined, kind, resourceId: TEST_ID },
    });

    expect(readGroups(component)).toStrictEqual(
      kind.paletteCategories.map(({ category, types }) => ({
        items: types.map((type) => ({ icon: kind.icons[type], title: kind.titles[type] })),
        title: category,
      })),
    );
  });

  // The webpage has no form nodes, so a survey invite is how a published page collects answers. A survey's input kinds
  // Are the only form nodes there are, and none of them is in the palette's categories
  test("the webpage palette offers no survey input", () => {
    expect.hasAssertions();

    const surveyNodeTypes: string[] = Object.values(SurveyNodeType);

    expect(
      webpageKind.paletteCategories
        .flatMap<string>(({ types }) => types)
        .filter((type) => surveyNodeTypes.includes(type)),
    ).toStrictEqual([]);
  });

  test("a merge field inserts a text carrying its column's token into the selected column", async () => {
    expect.hasAssertions();

    const columnId = v7();
    const insertedId = v7();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getEmailDocument, setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, {
      content: [
        {
          props: {
            children: [{ props: { children: [], id: columnId }, type: MjmlNodeType.Column }],
            id: TEST_SECTION_ID,
          },
          type: MjmlNodeType.Section,
        },
      ],
      root: { props: { lang: "", title: "" } },
    });
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, columnId);
    const { setMergeFieldColumns } = pageBuilderDocumentStore;
    setMergeFieldColumns(TEST_ID, ["a"]);
    const component = await mountSuspendedInHost(PageBuilderPalette, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        getDocument: () => getEmailDocument(TEST_ID),
        kind: emailKind,
        resourceId: TEST_ID,
      },
    });

    vi.mocked<() => string>(v7).mockReturnValueOnce(insertedId);
    await component
      .findAll("button")
      .find((button) => button.text() === "a")
      ?.trigger("click");

    expect(getEmailDocument(TEST_ID)?.content).toStrictEqual([
      {
        props: {
          children: [
            {
              props: {
                children: [
                  {
                    props: {
                      content: {
                        content: [{ content: [{ text: "{{a}}", type: "text" }], type: "paragraph" }],
                        type: "doc",
                      },
                      id: insertedId,
                    },
                    type: MjmlNodeType.Text,
                  },
                ],
                id: columnId,
              },
              type: MjmlNodeType.Column,
            },
          ],
          id: TEST_SECTION_ID,
        },
        type: MjmlNodeType.Section,
      },
    ]);
  });

  test("a press on a block starts its palette drag where a frame can take it", async () => {
    expect.hasAssertions();

    const frameGeometry = createFrameGeometry();
    const getFrameGeometry = () => frameGeometry;
    const startPaletteDrag = vi.fn<StartPaletteDrag>();
    const component = await mountSuspendedInHost(PageBuilderPalette, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        getDocument: () => undefined,
        getFrameGeometry,
        kind: webpageKind,
        resourceId: TEST_ID,
        startPaletteDrag,
      },
    });

    await component
      .findAll("button")
      .find((button) => button.text() === WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Text])
      ?.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0 });

    const [, pointerEvent] = takeOne(startPaletteDrag.mock.calls);

    expect(startPaletteDrag).toHaveBeenCalledExactlyOnceWith(WebpageNodeType.Text, pointerEvent, getFrameGeometry);
    expect(pointerEvent.type).toBe("pointerdown");
  });

  test("a press on a block starts no palette drag where no frame can take it", async () => {
    expect.hasAssertions();

    const startPaletteDrag = vi.fn<StartPaletteDrag>();
    const component = await mountSuspendedInHost(PageBuilderPalette, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        getDocument: () => undefined,
        getFrameGeometry: () => undefined,
        kind: webpageKind,
        resourceId: TEST_ID,
        startPaletteDrag,
      },
    });

    await component
      .findAll("button")
      .find((button) => button.text() === WEBPAGE_NODE_TYPE_TITLE_MAP[WebpageNodeType.Text])
      ?.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0 });

    expect(startPaletteDrag).not.toHaveBeenCalled();
  });

  test("a press on a merge field starts its column's drag where a frame can take it", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setMergeFieldColumns } = pageBuilderDocumentStore;
    setMergeFieldColumns(TEST_ID, ["a"]);
    const frameGeometry = createFrameGeometry();
    const getFrameGeometry = () => frameGeometry;
    const startMergeFieldDrag = vi.fn<StartMergeFieldDrag>();
    const component = await mountSuspendedInHost(PageBuilderPalette, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        getDocument: () => undefined,
        getFrameGeometry,
        kind: emailKind,
        resourceId: TEST_ID,
        startMergeFieldDrag,
      },
    });

    await component
      .findAll("button")
      .find((button) => button.text() === "a")
      ?.trigger("pointerdown", { button: 0, clientX: 0, clientY: 0 });

    const [, pointerEvent] = takeOne(startMergeFieldDrag.mock.calls);

    expect(startMergeFieldDrag).toHaveBeenCalledExactlyOnceWith("a", pointerEvent, getFrameGeometry);
    expect(pointerEvent.type).toBe("pointerdown");
  });

  // A Column is listed only while a Columns slot is the insertion point, so the palette lists it and nothing else there
  test("the palette lists only the kinds the selection's slot accepts", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getDocument, setDocument } = pageBuilderDocumentStore;
    setDocument(TEST_ID, webpageKind, {
      content: [
        {
          props: {
            children: [
              {
                props: {
                  children: [
                    {
                      props: { content: TEST_TEXT_CONTENT, elementId: "", id: TEST_THIRD_ID },
                      type: WebpageNodeType.Text,
                    },
                  ],
                  elementId: "",
                  id: TEST_OTHER_ID,
                },
                type: WebpageNodeType.Column,
              },
            ],
            elementId: "",
            id: TEST_SECTION_ID,
          },
          type: WebpageNodeType.Columns,
        },
      ],
      root: TEST_ROOT,
    });
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);
    const component = await mountSuspendedInHost(PageBuilderPalette, {
      props: {
        announce: vi.fn<(message: string) => void>(),
        getDocument: () => getDocument(TEST_ID),
        kind: webpageKind,
        resourceId: TEST_ID,
      },
    });

    expect(readGroups(component)).toStrictEqual([
      {
        items: [{ icon: webpageKind.icons[WebpageNodeType.Column], title: webpageKind.titles[WebpageNodeType.Column] }],
        title: takeOne(webpageKind.paletteCategories, 0).category,
      },
    ]);
  });
});
