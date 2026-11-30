// @vitest-environment nuxt
import type { ButtonNodeProps } from "#shared/models/pageBuilder/ButtonNodeProps";
import type { WebpageNode } from "#shared/models/pageBuilder/WebpageNode";
import type { JsonPatchOperation } from "@esposter/shared";

import { EmailEditor } from "#shared/models/emailEditor/data/EmailEditor";
import { ButtonTarget } from "#shared/models/pageBuilder/ButtonTarget";
import { WebpageNodeType } from "#shared/models/pageBuilder/WebpageNodeType";
import { WebpageEditor } from "#shared/models/webpageEditor/data/WebpageEditor";
import { TEST_ID, TEST_URL } from "#shared/services/pageBuilder/constants.test";
import { createButton } from "#shared/services/pageBuilder/createButton.test";
import { TOPICS_HEADER } from "#shared/services/realtime/constants";
import { formatTopicsHeaderValue } from "#shared/services/realtime/formatTopicsHeaderValue";
import { createResourceListItem } from "#shared/services/resource/list/createResourceListItem.test";
import { useReadOpenResource } from "#src/composables/resource/useReadOpenResource";
import { getLastOpenRealtimeSocketCall } from "#src/services/realtime/openRealtimeSocket.test";
import { setupMswTrpc } from "#src/services/trpc/setupMswTrpc.test";
import { useEmailEditorStore } from "#src/store/emailEditor/index";
import { usePageBuilderDocumentStore } from "#src/store/pageBuilder/document";
import { usePageBuilderHistoryStore } from "#src/store/pageBuilder/history";
import { useConnectionStore } from "#src/store/realtime/connection";
import { useResourceStore } from "#src/store/resource/index";
import { useVersionHistoryStore } from "#src/store/resource/versionHistory";
import { useWebpageEditorStore } from "#src/store/webpageEditor/index";
import { getTopic, ResourceType, SnapshotChannel, TopicKind } from "@esposter/db-schema";
import { JsonPatchOperationType, noop, waitForSynchronizedFunctions } from "@esposter/shared";
import { describe, expect, test, vi } from "vitest";
import { updateBlockNodeProps } from "vue-block-editor-headless";

vi.mock(
  import("#src/services/realtime/openRealtimeSocket"),
  () => import("#src/services/realtime/openRealtimeSocket.test"),
);

describe(useVersionHistoryStore, () => {
  const { trpcMsw } = setupMswTrpc();
  const TEST_EDIT_LABEL = "Change label";
  const TEST_EDITED_LABEL = "Edited";
  const TEST_RESTORED_LABEL = "Restored";
  // The restored draft's label differs from the one the undo would write back, so a surviving entry is visible
  const restoredContent: WebpageNode[] = [
    {
      props: { elementId: "", href: TEST_URL, id: TEST_ID, label: TEST_RESTORED_LABEL, target: ButtonTarget.SameTab },
      type: WebpageNodeType.Button,
    },
  ];
  const restoredEmail = new EmailEditor({ content: [], root: { props: { lang: "", title: TEST_RESTORED_LABEL } } });

  // A revision saved elsewhere publishes the resource's topic, which the history read names in its answer, so the panel
  // Reads the history again rather than keeping the list it was opened with
  test("reads the history again when a topic its answer names is published", async () => {
    expect.hasAssertions();

    const connectionStore = useConnectionStore();
    const { openUser } = connectionStore;
    openUser();
    const [, onFrame] = getLastOpenRealtimeSocketCall();
    const resource = createResourceListItem();
    const topic = getTopic(TopicKind.Resource, resource.id);
    let isRevisionSaved = false;
    trpcMsw.resource.readSnapshotHistory.query(({ ctx, input }) => {
      ctx.responseHeaders.set(
        TOPICS_HEADER,
        formatTopicsHeaderValue("resource.readSnapshotHistory", { readAt: 0, signature: "", topics: [{ topic }] }),
      );
      if (!isRevisionSaved) return [];

      return [
        { channel: SnapshotChannel.Revisions, isCurrent: false, summary: input.id, takenAt: new Date(0), version: 0 },
      ];
    });
    const resourceStore = useResourceStore();
    const { applyResource } = resourceStore;
    const versionHistoryStore = useVersionHistoryStore();
    const { versions } = storeToRefs(versionHistoryStore);
    const { readSnapshotHistory } = versionHistoryStore;
    applyResource(resource, null, null);
    await readSnapshotHistory({ id: resource.id });
    isRevisionSaved = true;
    onFrame?.(JSON.stringify({ data: { topic }, type: "invalidate" }));
    await waitForSynchronizedFunctions();

    expect(versions.value.map(({ summary }) => summary)).toStrictEqual([resource.id]);
  });

  // The timeline is one run in the panel's scope, so a read issued after it aborts it: the older read's answer is never
  // Filed, whichever resource it was for, and the list the reader switches back to is not the older read's
  test("a history read that a newer read aborts never lands", async () => {
    expect.hasAssertions();

    const { promise: readGate, resolve: releaseRead } = Promise.withResolvers<void>();
    const { promise: isReadReached, resolve: onReadReached } = Promise.withResolvers<void>();
    const firstResource = createResourceListItem();
    const secondResource = createResourceListItem();
    trpcMsw.resource.readSnapshotHistory.query(async ({ input }) => {
      if (input.id === firstResource.id) {
        onReadReached();
        await readGate;
      }
      return [
        { channel: SnapshotChannel.Revisions, isCurrent: false, summary: input.id, takenAt: new Date(0), version: 0 },
      ];
    });
    const resourceStore = useResourceStore();
    const { applyResource } = resourceStore;
    const versionHistoryStore = useVersionHistoryStore();
    const { versions } = storeToRefs(versionHistoryStore);
    const { readSnapshotHistory } = versionHistoryStore;
    applyResource(firstResource, null, null);
    const firstRead = readSnapshotHistory({ id: firstResource.id });
    // A read issued in the same tick would share the held one's batch and settle with it
    await isReadReached;
    applyResource(secondResource, null, null);
    await readSnapshotHistory({ id: secondResource.id });
    releaseRead();
    await firstRead;

    expect(versions.value.map(({ summary }) => summary)).toStrictEqual([secondResource.id]);

    applyResource(firstResource, null, null);

    expect(versions.value).toStrictEqual([]);
  });

  // A restore replaces the draft under the open page, so the edits its history holds describe a document that is gone.
  // An email is restored through the same reload, so the draft it replaces takes its undo history with it
  test.each([
    {
      edit: updateBlockNodeProps<ButtonNodeProps>("/content/0", { label: TEST_EDITED_LABEL }),
      expected: restoredContent,
      name: "a webpage",
      // Loads the webpage's draft, and returns the function that makes the reload read the restored one
      openDraft: async () => {
        let content = new WebpageEditor({ content: [createButton(TEST_ID)] });
        trpcMsw.webpage.readResourceContent.query(() => content);
        trpcMsw.webpage.readResourcePublication.query(() => undefined);
        const webpageEditorStore = useWebpageEditorStore();
        const { loadContent } = webpageEditorStore;
        await loadContent();

        return () => {
          content = new WebpageEditor({ content: restoredContent });
        };
      },
      read: (resourceId: string) => {
        const pageBuilderDocumentStore = usePageBuilderDocumentStore();
        const { getDocument } = pageBuilderDocumentStore;

        return getDocument(resourceId)?.content;
      },
      type: ResourceType.Webpage,
    },
    {
      edit: [
        { op: JsonPatchOperationType.Add, path: "/root/props/title", value: TEST_EDITED_LABEL },
      ] satisfies JsonPatchOperation[],
      expected: restoredEmail.root,
      name: "an email",
      openDraft: async () => {
        let content = new EmailEditor({ content: [], root: { props: { lang: "", title: "" } } });
        trpcMsw.email.readResourceContent.query(() => content);
        trpcMsw.email.readResourcePublication.query(() => undefined);
        const emailEditorStore = useEmailEditorStore();
        const { loadContent } = emailEditorStore;
        await loadContent();

        return () => {
          content = restoredEmail;
        };
      },
      read: (resourceId: string) => {
        const pageBuilderDocumentStore = usePageBuilderDocumentStore();
        const { getEmailDocument } = pageBuilderDocumentStore;

        return getEmailDocument(resourceId)?.root;
      },
      type: ResourceType.Email,
    },
  ])("restoring $name version leaves nothing to undo", async ({ edit, expected, openDraft, read, type }) => {
    expect.hasAssertions();

    const resource = createResourceListItem({ resourceType: type });
    Object.assign(useRouter().currentRoute.value.params, { id: resource.id });
    trpcMsw.resource.readResource.query(() => ({ ...resource, favorite: null, publication: null }));
    trpcMsw.resource.restoreSnapshotVersion.mutation(() => ({ resource, undoRevisionVersion: undefined }));
    trpcMsw.resource.readSnapshotHistory.query(() => []);
    await useReadOpenResource().readResource();
    const setRestoredContent = await openDraft();
    const pageBuilderHistoryStore = usePageBuilderHistoryStore();
    const { applyEdit, getUndoLabel, undo } = pageBuilderHistoryStore;
    applyEdit(resource.id, edit, TEST_EDIT_LABEL).match(noop, (error) => {
      throw error;
    });
    const undoLabelBeforeRestore = getUndoLabel(resource.id);
    setRestoredContent();
    const versionHistoryStore = useVersionHistoryStore();
    const { restoreSnapshot } = versionHistoryStore;
    await restoreSnapshot({ channel: SnapshotChannel.Revisions, version: 1 });
    undo(resource.id);

    expect(undoLabelBeforeRestore).toBe(TEST_EDIT_LABEL);
    expect(getUndoLabel(resource.id)).toBe("");
    expect(read(resource.id)).toStrictEqual(expected);
  });
});
