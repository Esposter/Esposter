// @vitest-environment nuxt
import type { ResourceInResource } from "@esposter/db-schema";

import { DatasetProviderType } from "#shared/models/dataset/DatasetProviderType";
import { EmailEditor } from "#shared/models/emailEditor/data/EmailEditor";
import {
  TEST_ID,
  TEST_LABEL,
  TEST_LANG,
  TEST_OTHER_ID,
  TEST_THIRD_ID,
} from "#shared/services/pageBuilder/constants.test";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { emailKind } from "#src/services/pageBuilder/emailKind";
import { TEST_TRPC_ERROR } from "#src/services/trpc/constants.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useEmailEditorStore } from "#src/store/emailEditor/index";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { ResourceType } from "@esposter/db-schema";
import { waitForSynchronizedFunctions } from "@esposter/shared";
import { flushPromises } from "@vue/test-utils";
import { MjmlNodeType } from "mjml-blocks";
import { v7 } from "uuid";
import { beforeEach, describe, expect, test, vi } from "vitest";

describe(useEmailEditorStore, () => {
  const { trpcMsw } = setupMswTrpc();
  const resourceId = v7();
  const createResource = (contentVersion = 0) =>
    createResourceListItem({ contentVersion, id: resourceId, type: ResourceType.Email });
  let content: EmailEditor;
  let savedContents: unknown[];
  let saveResourceContent: ReturnType<typeof vi.fn<() => ResourceInResource>>;

  beforeEach(async () => {
    Object.assign(useRouter().currentRoute.value.params, { id: resourceId });
    content = new EmailEditor({ content: [], root: { props: { lang: "", title: "" } } });
    savedContents = [];
    saveResourceContent = vi.fn<() => ResourceInResource>(() => createResource(1));
    trpcMsw.resource.readResource.query(() => ({ ...createResource(), favorite: null, publication: null }));
    trpcMsw.email.readResourceContent.query(() => content);
    trpcMsw.email.readResourcePublication.query(() => undefined);
    trpcMsw.email.saveResourceContent.mutation(({ input }) => {
      savedContents.push({ content: input.content.content, id: input.content.id });
      return saveResourceContent();
    });
    // The page reads the row before any blade mounts, and a content load reads only the blob
    const { readResource } = useReadOpenResource();
    await readResource();
  });

  test("an email edit is saved as the content's body and head, under the loaded identity", async () => {
    expect.hasAssertions();

    const emailEditorStore = useEmailEditorStore();
    const { loadContent, saveEmail } = emailEditorStore;
    await loadContent();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(resourceId, emailKind, { content: [], root: { props: { attributes: {}, lang: "", title: "" } } });
    saveEmail(resourceId);
    await flushPromises();

    expect(savedContents).toStrictEqual([{ content: [], id: content.id }]);
  });

  test("a critique warning does not refuse an email save", async () => {
    expect.hasAssertions();

    const emailEditorStore = useEmailEditorStore();
    const { loadContent, saveEmail } = emailEditorStore;
    await loadContent();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    // A button with no address is a critique warning, which the save does not read
    const document = {
      content: [
        {
          props: {
            children: [
              {
                props: {
                  children: [{ props: { content: TEST_LABEL, id: TEST_ID }, type: MjmlNodeType.Button }],
                  id: TEST_OTHER_ID,
                },
                type: MjmlNodeType.Column,
              },
            ],
            id: TEST_THIRD_ID,
          },
          type: MjmlNodeType.Section,
        },
      ],
      root: { props: { lang: "", title: "" } },
    };
    setEmailDocument(resourceId, emailKind, document);
    saveEmail(resourceId);
    await flushPromises();

    expect(savedContents).toStrictEqual([{ content: document.content, id: content.id }]);
  });

  test("carries the dataset binding across an email save", async () => {
    expect.hasAssertions();

    const datasetReference = { id: v7(), type: DatasetProviderType.Sheet };
    content = new EmailEditor({ content: [], datasetReference, root: { props: { lang: "", title: "" } } });
    const emailEditorStore = useEmailEditorStore();
    const { loadContent, saveEmail } = emailEditorStore;
    const { datasetReference: storedDatasetReference } = storeToRefs(emailEditorStore);
    await loadContent();
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { setEmailDocument } = pageBuilderDocumentStore;
    setEmailDocument(resourceId, emailKind, { content: [], root: { props: { lang: "", title: "" } } });
    saveEmail(resourceId);
    await flushPromises();

    expect(storedDatasetReference.value).toStrictEqual(datasetReference);
  });

  test("skips the store echo that follows the load", async () => {
    expect.hasAssertions();

    const emailEditorStore = useEmailEditorStore();
    const { loadContent, saveEmail } = emailEditorStore;
    await loadContent();
    saveEmail(resourceId);
    await flushPromises();

    expect(saveResourceContent).not.toHaveBeenCalled();
  });

  // A refused save leaves the binding the reader chose on screen, with the save state reading Failed
  test("a refused dataset binding stays on the content", async () => {
    expect.hasAssertions();

    content = new EmailEditor({
      content: [],
      datasetReference: { id: v7(), type: DatasetProviderType.Sheet },
      root: { props: { lang: "", title: "" } },
    });
    trpcMsw.email.saveResourceContent.mutation(() => {
      throw TEST_TRPC_ERROR;
    });
    const emailEditorStore = useEmailEditorStore();
    const { datasetReference } = storeToRefs(emailEditorStore);
    const { loadContent, saveDatasetReference } = emailEditorStore;
    await loadContent();
    const chosenDatasetReference = { id: v7(), type: DatasetProviderType.Sheet };
    saveDatasetReference(chosenDatasetReference);
    await waitForSynchronizedFunctions();

    expect(datasetReference.value).toStrictEqual(chosenDatasetReference);
  });

  test("a deserialized email keeps its saved body and head", async () => {
    expect.hasAssertions();

    content = new EmailEditor({
      content: [{ props: { children: [], id: TEST_ID }, type: MjmlNodeType.Section }],
      root: { props: { lang: TEST_LANG, title: TEST_LABEL } },
    });
    const emailEditorStore = useEmailEditorStore();
    const { loadContent } = emailEditorStore;
    const pageBuilderDocumentStore = usePageBuilderDocumentStore();
    const { getEmailDocument } = pageBuilderDocumentStore;
    await loadContent();

    expect(getEmailDocument(resourceId)).toStrictEqual({ content: content.content, root: content.root });
  });
});
