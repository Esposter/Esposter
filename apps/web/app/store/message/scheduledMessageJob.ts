import type { ScheduledMessageJobWithRoom } from "#shared/models/db/message/scheduledMessageJob/ScheduledMessageJobWithRoom";
import type { WriteResponse } from "#src/models/shared/overlay/WriteResponse";
import type { Page } from "@esposter/db-schema";

import { reminderTable, scheduledMessageTable } from "#src/services/message/scheduledMessageJob/constants";
import { getReminderRow } from "#src/services/message/scheduledMessageJob/getReminderRow";
import { getScheduledMessageRow } from "#src/services/message/scheduledMessageJob/getScheduledMessageRow";
import { getTombstoneEntry } from "#src/services/message/scheduledMessageJob/getTombstoneEntry";
import { createSingleFlight } from "#src/services/shared/createSingleFlight";
import { createRowResponse } from "#src/services/shared/overlay/createRowResponse";
import { createErrorAlert } from "#src/services/trpc/createErrorAlert";
import { useOverlayStore } from "#src/store/overlay";
import { ScheduledMessageJobType } from "@esposter/db-schema";
import { getResultAsync, noop, withFinalizerAsync } from "@esposter/shared";

export const useScheduledMessageJobStore = defineStore("message/scheduledMessageJob", () => {
  const { $trpc } = useNuxtApp();
  const userId = useSessionUserId();
  const overlayStore = useOverlayStore();
  const { arrive, view, writeOptimistic } = overlayStore;
  const reminders = view(reminderTable);
  const scheduledMessages = view(scheduledMessageTable);
  // The page names the jobs in the order the server gives them. Each job's row arrives at the version its page read it
  // At, so a read that lands after a cancel cannot list the job again
  const {
    items: pageItems,
    readItems: readPageItems,
    readMoreItems: readMorePageItems,
    ...restCursorPaginationData
  } = useCursorPaginationData<ScheduledMessageJobWithRoom>();
  const arriveJobs = ({ items: jobs }: Page<ScheduledMessageJobWithRoom>) => {
    for (const job of jobs)
      if (job.payload.type === ScheduledMessageJobType.Reminder)
        arrive(reminderTable, { ...getReminderRow(job, job.payload), deletedAt: null, version: job.version });
      else
        arrive(scheduledMessageTable, {
          ...getScheduledMessageRow(job, job.payload, userId.value),
          deletedAt: null,
          version: job.version,
        });
  };
  // A job is listed while its row is live in the overlay. The page is the membership, and the view holds only live
  // Rows, so a cancel or a send that tombstones a job's row takes it off the list the moment that write is sent
  const items = computed(() => {
    const liveIds = new Set([...reminders.value, ...scheduledMessages.value].map(({ id }) => id));
    return pageItems.value.filter(({ id }) => liveIds.has(id));
  });
  // The badge counts every job the user has, not just the page on screen, so the server holds that count and it is read
  // Again once a write settles, rather than adjusted. One read runs at a time, and a failed read keeps the last count
  const scheduledMessageJobCount = ref(0);
  const flushScheduledMessageJobCount = createSingleFlight(async () => {
    scheduledMessageJobCount.value = await $trpc.message.scheduledMessageJob.readMyScheduledMessageJobsCount.query();
  });
  const readScheduledMessageJobCount = () => getResultAsync(flushScheduledMessageJobCount).match(noop, console.error);
  const readItems: typeof readPageItems = (query, options) =>
    readPageItems(async () => {
      const page = await query();
      arriveJobs(page);
      return page;
    }, options);
  const readMoreItems: typeof readMorePageItems = (query, onComplete) =>
    readMorePageItems(async (cursor) => {
      const page = await query(cursor);
      arriveJobs(page);
      return page;
    }, onComplete);
  // Both writes draw the job's row gone as they are sent, and the tombstone their answer names confirms that entry
  const writeJobTombstone = (job: ScheduledMessageJobWithRoom, mutate: () => Promise<WriteResponse>) => {
    const deletedAt = new Date();
    writeOptimistic(mutate, { entry: getTombstoneEntry(job, userId.value, deletedAt), onError: createErrorAlert });
  };
  // A cancel is drawn at once. The tombstone its answer names confirms the entry, and a refused cancel drops the entry,
  // So the job is listed again with nothing restored. `onCancelled` runs once the server has answered, so a caller's
  // Own follow-up never runs for a cancel that was refused
  const cancelScheduledMessageJob = (job: ScheduledMessageJobWithRoom, onCancelled?: () => void) => {
    writeJobTombstone(job, async () => {
      const cancelled = await withFinalizerAsync(
        () => $trpc.message.scheduledMessageJob.cancelScheduledMessageJob.mutate({ id: job.id, roomId: job.roomId }),
        readScheduledMessageJobCount,
      );
      onCancelled?.();
      return cancelled.kind === ScheduledMessageJobType.Reminder
        ? createRowResponse(reminderTable, cancelled.row)
        : createRowResponse(scheduledMessageTable, cancelled.row);
    });
  };
  // A reminder posts nothing, so only a scheduled message is sent now, through the room it is held by
  const sendScheduledMessageNow = (job: ScheduledMessageJobWithRoom) => {
    writeJobTombstone(job, async () => {
      const sentScheduledMessage = await withFinalizerAsync(
        () => $trpc.message.scheduledMessage.sendScheduledMessageNow.mutate({ id: job.id, roomId: job.roomId }),
        readScheduledMessageJobCount,
      );
      return createRowResponse(scheduledMessageTable, sentScheduledMessage);
    });
  };
  return {
    cancelScheduledMessageJob,
    items,
    readItems,
    readMoreItems,
    readScheduledMessageJobCount,
    scheduledMessageJobCount,
    sendScheduledMessageNow,
    ...restCursorPaginationData,
  };
});
