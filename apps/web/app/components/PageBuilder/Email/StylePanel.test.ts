// @vitest-environment nuxt
import type { MjmlDocument } from "mjml-blocks";

import { MimeType } from "#shared/models/file/MimeType";
import {
  TEST_ID,
  TEST_LABEL,
  TEST_OTHER_ID,
  TEST_THIRD_ID,
  TEST_URL,
} from "#shared/services/pageBuilder/constants.test";
import { mountSuspendedInHost } from "#shared/test/mountSuspendedInHost.test";
import PageBuilderEmailStylePanel from "#src/components/PageBuilder/Email/StylePanel.vue";
import { getFieldInput } from "#src/components/PageBuilder/StylePanel/getFieldInput.test";
import { getSectorTitle } from "#src/components/PageBuilder/StylePanel/getSectorTitle.test";
import { chooseFile } from "#src/components/Ui/driveFields.test";
import { emailKind } from "#src/services/pageBuilder/emailKind";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { usePageBuilderCanvasStore } from "#src/store/pageBuilder/canvas";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { flushPromises } from "@vue/test-utils";
import { MjmlNodeType } from "mjml-blocks";
import { v7 } from "uuid";
import { describe, expect, test, vi } from "vitest";

// The upload is covered by useUploadResourceFile's own suite, so it is answered with the address the file is stored at
vi.mock(import("#src/composables/resource/useUploadResourceFile"), () => ({
  useUploadResourceFile: () => () => Promise.resolve(TEST_URL),
}));

const createImageDocument = (): MjmlDocument => ({
  content: [
    {
      props: {
        children: [
          {
            props: {
              children: [{ props: { alt: "a", id: TEST_OTHER_ID, src: "" }, type: MjmlNodeType.Image }],
              id: TEST_THIRD_ID,
            },
            type: MjmlNodeType.Column,
          },
        ],
        id: v7(),
      },
      type: MjmlNodeType.Section,
    },
  ],
  root: { props: { lang: "", title: "" } },
});

const createButtonDocument = (): MjmlDocument => ({
  content: [
    {
      props: {
        children: [
          {
            props: {
              children: [
                { props: { content: TEST_LABEL, href: TEST_URL, id: TEST_OTHER_ID }, type: MjmlNodeType.Button },
              ],
              id: TEST_THIRD_ID,
            },
            type: MjmlNodeType.Column,
          },
        ],
        id: v7(),
      },
      type: MjmlNodeType.Section,
    },
  ],
  root: { props: { lang: "", title: "" } },
});

describe("pageBuilderEmailStylePanel", () => {
  const { trpcMsw } = setupMswTrpc();
  const TEST_OTHER_FILE_URL = "b";
  const TEXT_CONTENT = { content: [{ content: [{ text: "a", type: "text" }], type: "paragraph" }], type: "doc" };
  const createTextDocument = (fontSize: string, rootFontSize: string): MjmlDocument => ({
    content: [
      {
        props: {
          children: [
            {
              props: {
                children: [
                  {
                    props: { content: TEXT_CONTENT, "font-size": fontSize, id: TEST_OTHER_ID },
                    type: MjmlNodeType.Text,
                  },
                ],
                id: TEST_THIRD_ID,
              },
              type: MjmlNodeType.Column,
            },
          ],
          id: v7(),
        },
        type: MjmlNodeType.Section,
      },
    ],
    root: { props: { attributes: { [MjmlNodeType.Text]: { "font-size": rootFontSize } }, lang: "", title: "" } },
  });

  test("an email text has no breakpoint or state choice", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, createTextDocument("20px", "16px"));
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId: TEST_ID } });
    const labels = component.findAll("label").map((label) => label.text());

    expect(component.text()).not.toContain("Style state");
    expect(component.text()).not.toContain("Hover");
    expect(labels).toMatchInlineSnapshot(`
      [
        "padding",
        "padding-bottom",
        "padding-left",
        "padding-right",
        "padding-top",
        "height",
        "color",
        "font-family",
        "font-size",
        "font-style",
        "font-weight",
        "letter-spacing",
        "line-height",
        "text-decoration",
        "text-transform",
        "background-color",
        "container-background-color",
      ]
    `);
  });

  test("clearing a field restores the root's default", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, createTextDocument("20px", "16px"));
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId: TEST_ID } });
    const getFontSizeInput = () => {
      const forId = component
        .findAll("label")
        .find((label) => label.text() === "font-size")
        ?.attributes("for");
      return component.get<HTMLInputElement>(`#${forId}`);
    };
    const startingPlaceholder = getFontSizeInput().attributes("placeholder");

    await getFontSizeInput().setValue("");

    expect(startingPlaceholder).toBe("20px");
    expect(getFontSizeInput().attributes("placeholder")).toBe("16px");
  });

  test("an uploaded image becomes the image's source", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    trpcMsw.email.readResourceFiles.query(() => []);

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(resourceId, emailKind, createImageDocument());
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(resourceId, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId } });
    await chooseFile(component, new File([], "a", { type: MimeType.Png }));
    await flushPromises();
    await nextTick();
    const forId = component
      .findAll("label")
      .find((label) => label.text() === "src")
      ?.attributes("for");

    expect(component.get<HTMLInputElement>(`#${forId}`).element.value).toBe(TEST_URL);
  });

  test("a text's fields are grouped by sector", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, createTextDocument("20px", "16px"));
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId: TEST_ID } });

    expect(getSectorTitle(component, "font-size")).toBe("Typography");
    expect(getSectorTitle(component, "padding")).toBe("Spacing");
  });

  test("a sector with no field for the node is not drawn", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, createButtonDocument());
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId: TEST_ID } });
    const sectorTitles = component.findAll("button").map((button) => button.text());

    expect(sectorTitles).toMatchInlineSnapshot(`
      [
        "Layout",
        "center",
        "middle",
        "Spacing",
        "Size",
        "Typography",
        "text-align",
        "Background",
        "Border",
        "Other",
        "Reset",
      ]
    `);
  });

  test("a field no sector names is grouped under Other", async () => {
    expect.hasAssertions();

    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(TEST_ID, emailKind, createButtonDocument());
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(TEST_ID, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId: TEST_ID } });

    expect(getSectorTitle(component, "href")).toBe("Other");
  });

  test("the email picker lists the images the email already holds", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    trpcMsw.email.readResourceFiles.query(() => [
      { mimetype: "image/png", size: 2048, url: TEST_URL },
      { mimetype: "image/gif", size: 1024, url: TEST_OTHER_FILE_URL },
    ]);
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(resourceId, emailKind, createImageDocument());
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(resourceId, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId } });
    await flushPromises();

    // The picker is the select labelled by its category, and it lists the images the email holds as its options
    await component.get('[role="combobox"][aria-label="Choose image"]').trigger("click");
    await flushPromises();

    expect(
      component
        .findAll('[role="option"]')
        .map((option) => ({ title: option.text(), value: option.attributes("data-id") })),
    ).toStrictEqual([
      { title: "image/png, 2 KB", value: TEST_URL },
      { title: "image/gif, 1 KB", value: TEST_OTHER_FILE_URL },
    ]);
  });

  test("choosing a listed email image sets the picked node source", async () => {
    expect.hasAssertions();

    const resourceId = v7();
    trpcMsw.email.readResourceFiles.query(() => [{ mimetype: "image/png", size: 2048, url: TEST_URL }]);
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(resourceId, emailKind, createImageDocument());
    const pageBuilderCanvasStore = usePageBuilderCanvasStore();
    const { setSelectedNodeId } = pageBuilderCanvasStore;
    setSelectedNodeId(resourceId, TEST_OTHER_ID);

    const component = await mountSuspendedInHost(PageBuilderEmailStylePanel, { props: { resourceId } });
    await flushPromises();
    await component.get('[role="combobox"][aria-label="Choose image"]').trigger("click");
    await flushPromises();
    await component.get(`[role="option"][data-id="${TEST_URL}"]`).trigger("click");
    await flushPromises();

    expect((getFieldInput(component, "src").element as HTMLInputElement).value).toBe(TEST_URL);
  });
});
