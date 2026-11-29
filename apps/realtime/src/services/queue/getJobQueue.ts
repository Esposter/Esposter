import type { QueueJob } from "@esposter/db-schema";

import { QueueJobBindingNameMap } from "@esposter/db-schema";
import { env } from "cloudflare:workers";

// The realtime Worker produces to the notification queue, which carries due reminders and message notifications.
// It also produces to the derived-count queue, which carries a room's recount.
// The binding is read through the shared job map, so a call site never repeats it.
export const getJobQueue = (job: typeof QueueJob.ProcessNotification | typeof QueueJob.ReconcileDerivedCount) =>
  env[QueueJobBindingNameMap[job]];
