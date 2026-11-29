import { deleteAccountHandler } from "#src/handlers/deleteAccountHandler";
import { deleteOrphanedProfileImageHandler } from "#src/handlers/deleteOrphanedProfileImageHandler";
import { exportUserDataHandler } from "#src/handlers/exportUserDataHandler";
import { processBlobDeletionHandler } from "#src/handlers/processBlobDeletionHandler";
import { processNotificationHandler } from "#src/handlers/processNotificationHandler";
import { processWebhookHandler } from "#src/handlers/processWebhookHandler";
import { reconcileDerivedCountHandler } from "#src/handlers/reconcileDerivedCountHandler";
import { reconcileStorageLedgerEntryHandler } from "#src/handlers/reconcileStorageLedgerEntryHandler";
import { QueueJob } from "@esposter/db-schema";

// Each job's handler, keyed by the job the queue delivers. Exhaustive over QueueJob, so a new job has to
// Name its handler
export const QueueJobHandlerMap = {
  [QueueJob.DeleteAccount]: deleteAccountHandler,
  [QueueJob.DeleteOrphanedProfileImage]: deleteOrphanedProfileImageHandler,
  [QueueJob.ExportUserData]: exportUserDataHandler,
  [QueueJob.ProcessBlobDeletion]: processBlobDeletionHandler,
  [QueueJob.ProcessNotification]: processNotificationHandler,
  [QueueJob.ProcessWebhook]: processWebhookHandler,
  [QueueJob.ReconcileDerivedCount]: reconcileDerivedCountHandler,
  [QueueJob.ReconcileStorageLedgerEntry]: reconcileStorageLedgerEntryHandler,
} satisfies Record<QueueJob, (body: unknown) => Promise<void>>;
