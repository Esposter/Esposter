// @vitest-environment nuxt
import type { WebpageDocument } from "#shared/models/pageBuilder/WebpageDocument";
import type { ResourceInResource } from "@esposter/db-schema";

import { ButtonTarget } from "#shared/models/pageBuilder/ButtonTarget";
import { StyleBreakpoint } from "#shared/models/pageBuilder/StyleBreakpoint";
import { StyleState } from "#shared/models/pageBuilder/StyleState";
import { SurveyPublishState } from "#shared/models/pageBuilder/SurveyPublishState";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { WebpageEditor } from "#shared/models/webpageEditor/data/WebpageEditor";
import { TEST_ID, TEST_LABEL, TEST_OTHER_ID, TEST_ROOT, TEST_URL } from "#shared/services/pageBuilder/constants.test";
import { createTestTextNode, TEST_GREY_RGB_VALUE } from "#shared/services/pageBuilder/critique/constants.test";
import { critiqueWebpage } from "#shared/services/pageBuilder/critique/critiqueWebpage";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { EditorFindingSeverity } from "#src/models/editor/EditorFindingSeverity";
import { getCritiqueEditorFinding } from "#src/services/pageBuilder/getCritiqueEditorFinding";
import { webpageKind } from "#src/services/pageBuilder/webpageKind";
import { readBrowserColor } from "#src/services/shared/readBrowserColor";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { useWebpageEditorStore } from "#src/store/webpageEditor/index";
import { ResourceType } from "@esposter/db-schema";
import { flushPromises } from "@vue/test-utils";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

describe(useWebpageEditorStore, () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const createResource = (contentVersion = 0) =>
    createResourceListItem({ contentVersion, id: resourceId, resourceType: ResourceType.Webpage });
  let content: WebpageEditor;
  let savedContents: unknown[];
  let saveResourceContent: ReturnType<typeof vi.fn<() => ResourceInResource>>;

  beforeEach(async () => {
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    content = new WebpageEditor();
    savedContents = [];
    saveResourceContent = vi.fn<() => ResourceInResource>(() => createResource(1));
    trpcMsw.resource.readResource.query(() => ({ ...createResource(), favorite: null, publication: null }));
    trpcMsw.webpage.readResourceContent.query(() => content);
    trpcMsw.webpage.readResourcePublication.query(() => undefined);
    trpcMsw.webpage.saveResourceContent.mutation(({ input }) => {
      savedContents.push({ content: input.content.content, id: input.content.id });
      return saveResourceContent();
    });
    // The page reads the row before any blade mounts, and a content load reads only the blob
    const { readResource } = useReadOpenResource();
    await readResource();
  });

  test("a page edit is saved as the content's tree and root, under the loaded identity", async () => {
    expect.hasAssertions();

    const webpageEditorStore = useWebpageEditorStore();
    const { loadContent, saveWebpage } = webpageEditorStore;
    await loadContent();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    setDocument(resourceId, webpageKind, {
      content: [
        {
          props: { elementId: "", href: TEST_URL, id: TEST_ID, label: TEST_LABEL, target: ButtonTarget.SameTab },
          type: WebpageNodeType.Button,
        },
      ],
      root: TEST_ROOT,
    });
    saveWebpage(resourceId);
    await flushPromises();

    expect(savedContents).toStrictEqual([
      {
        content: [
          {
            props: { elementId: "", href: TEST_URL, id: TEST_ID, label: TEST_LABEL, target: ButtonTarget.SameTab },
            type: WebpageNodeType.Button,
          },
        ],
        id: content.id,
      },
    ]);
  });

  test("carries the share preview across a page save", async () => {
    expect.hasAssertions();

    const description = "a";
    content = new WebpageEditor({ description, imageUrl: TEST_URL });
    const webpageEditorStore = useWebpageEditorStore();
    const { webpageEditor } = storeToRefs(webpageEditorStore);
    const { loadContent, saveWebpage } = webpageEditorStore;
    await loadContent();
    saveWebpage(resourceId);
    await flushPromises();

    expect(webpageEditor.value.description).toBe(description);
    expect(webpageEditor.value.imageUrl).toBe(TEST_URL);
  });

  test("a warning does not refuse a save", async () => {
    expect.hasAssertions();

    const webpageEditorStore = useWebpageEditorStore();
    const { loadContent, saveWebpage } = webpageEditorStore;
    await loadContent();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setDocument } = pageBuilderDocumentStore;
    // A grey text under the contrast a text needs: the critique's one finding, a warning, on a page nothing refuses
    const webpageDocument: WebpageDocument = {
      content: [
        createTestTextNode(TEST_OTHER_ID, {
          [StyleBreakpoint.Base]: { [StyleState.Default]: { color: TEST_GREY_RGB_VALUE } },
        }),
      ],
      root: TEST_ROOT,
    };
    setDocument(resourceId, webpageKind, webpageDocument);
    saveWebpage(resourceId);
    await flushPromises();
    const critiqueFindings = critiqueWebpage(webpageDocument, {
      lookupSurveyPublishState: () => SurveyPublishState.Published,
      readColor: readBrowserColor,
    });
    const findings = critiqueFindings.map((finding) => getCritiqueEditorFinding(finding));

    expect(savedContents).toStrictEqual([{ content: webpageDocument.content, id: content.id }]);
    expect(findings).toStrictEqual([
      {
        message: "Contrast 1.61 to 1, under the 4.5 to 1 a text needs",
        nodeId: TEST_OTHER_ID,
        severity: EditorFindingSeverity.Warning,
      },
    ]);
  });

  test("skips the store echo that follows the load", async () => {
    expect.hasAssertions();

    const webpageEditorStore = useWebpageEditorStore();
    const { loadContent, saveWebpage } = webpageEditorStore;
    await loadContent();
    saveWebpage(resourceId);
    await flushPromises();

    expect(saveResourceContent).not.toHaveBeenCalled();
  });
});
