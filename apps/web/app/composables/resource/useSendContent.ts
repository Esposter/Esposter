import type { ContentBaseline } from "#src/models/resource/ContentBaseline";
import type { ContentSnapshot } from "#src/models/resource/contentSync/ContentSnapshot";
import type { ContentSync } from "#src/models/resource/contentSync/ContentSync";
import type { ContentSyncEvent } from "#src/models/resource/contentSync/ContentSyncEvent";

import { MAX_REQUEST_SIZE } from "#shared/services/app/constants";
import { STALE_CONTENT_VERSION_ERROR_MESSAGE } from "#shared/services/resource/constants";
import { ContentSyncEventType } from "#src/models/resource/contentSync/ContentSyncEvent";
import { resourceTable } from "#src/services/resource/overlay/constants";
import { getHeldResource } from "#src/services/resource/overlay/getHeldResource";
import { getSaveResourceEntry } from "#src/services/resource/overlay/getSaveResourceEntry";
import { saveResourceContentDelta } from "#src/services/resource/saveResourceContentDelta";
import { saveStagedResourceContent } from "#src/services/resource/saveStagedResourceContent";
import { getSha256Hex } from "#src/services/shared/getSha256Hex";
import { createRowResponse } from "#src/services/shared/overlay/createRowResponse";
import { getRequestBodyByteLength } from "#src/services/trpc/getRequestBodyByteLength";
import { useNotificationStore } from "#src/store/notification";
import { useOverlayStore } from "#src/store/overlay";
import { NotificationSeverity } from "@esposter/db-schema";

// The one write a save sends, issued by the content-sync runner for the opening it belongs to. Its answer, or its
// Refusal, is reported back to that opening as an event, which the machine judges, so the driver never handles either
export const useSendContent = ({
  contentBaseline,
  contentSync,
  dispatch,
  findContentSync,
  getResourceRouter,
  resourceRows,
}: {
  contentBaseline: ShallowRef<ContentBaseline | undefined>;
  contentSync: ShallowRef<ContentSync>;
  dispatch: (event: ContentSyncEvent, syncOpening: symbol) => void;
  findContentSync: (syncOpening: symbol) => ContentSync | undefined;
  getResourceRouter: ReturnType<typeof useResourceRouter>;
  resourceRows: ComputedRef<readonly { id: string; version?: number }[]>;
}) => {
  const notificationStore = useNotificationStore();
  const { createErrorNotification, createNotification } = notificationStore;
  const overlayStore = useOverlayStore();
  const { writeOptimistic } = overlayStore;
  const userId = useSessionUserId();
  return (syncOpening: symbol, snapshot: ContentSnapshot, contentVersion: number) => {
    const target = findContentSync(syncOpening);
    const resourceValue = target ? getHeldResource(resourceRows.value, target.resourceId) : undefined;
    if (!target || !resourceValue) return;

    const { id, resourceType } = resourceValue;
    const resourceRouter = getResourceRouter(resourceType);
    const contentBytes = new TextEncoder().encode(snapshot.json);
    writeOptimistic(
      async () => {
        const sent = { contentVersion, id };
        const input = { content: snapshot.content, ...sent };
        const baseline = contentBaseline.value?.id === id ? contentBaseline.value : undefined;
        // A body the server's request size limiter would refuse goes as a delta against the stored bytes when this
        // Client holds them, and staged through R2 otherwise. The body is measured as the transformer
        // Writes it, never as the content's own JSON, which is smaller — but only once the JSON alone is under the
        // Limit, since the body is never smaller than it
        const savedResource =
          contentBytes.byteLength >= MAX_REQUEST_SIZE || getRequestBodyByteLength(input) >= MAX_REQUEST_SIZE
            ? ((baseline && (await saveResourceContentDelta(resourceRouter, contentBytes, baseline, sent))) ??
              (await saveStagedResourceContent(resourceRouter, contentBytes, sent)))
            : /* oxlint-disable typescript/no-unsafe-type-assertion -- limit: the content read is the resource type
                 TType the caller names, which the store's runtime type cannot carry to the compiler; the
                 union of every type's content write takes the one argument each arm accepts, so the input
                 is named as never where it is saved */
              await resourceRouter.saveResourceContent.mutate(input as never);
        // oxlint-enable typescript/no-unsafe-type-assertion
        // The server stores its own serialization of the parsed document, which a content schema's transforms can
        // Make differ from what was sent, so the sent bytes become the baseline only when their hash is the one stored
        const contentHash = await getSha256Hex(contentBytes);
        contentBaseline.value =
          savedResource.contentHash === contentHash ? { bytes: contentBytes, hash: contentHash, id } : undefined;
        dispatch(
          {
            hash: savedResource.contentHash,
            type: ContentSyncEventType.SaveAcknowledged,
            version: savedResource.contentVersion,
          },
          syncOpening,
        );
        return createRowResponse(resourceTable, savedResource);
      },
      {
        // A content save shows no change, so its entry only reads the rows its answer names
        entry: getSaveResourceEntry(id, userId.value),
        onError: (error) => {
          const isStale = error.message === STALE_CONTENT_VERSION_ERROR_MESSAGE;
          // A stale refusal is another writer's save, which the notice offers as a choice while the resource is
          // Open. One the blade has moved on from has no notice to show it, so the edit it did not save is told instead
          if (!isStale) createErrorNotification(error);
          else if (contentSync.value.opening !== syncOpening)
            createNotification({
              severity: NotificationSeverity.Warning,
              title: `"${resourceValue.name}" was modified elsewhere, so your last edit to it was not saved`,
            });
          dispatch({ isStale, type: ContentSyncEventType.SaveRejected }, syncOpening);
        },
      },
    );
  };
};
