import { QUEUE_CONSUMER_RETRY_DELAY_SECONDS, QueueJob, QueueJobMaxRetriesMap } from "@esposter/db-schema";

// The row the room keeps its own state in. A room has one state row, so it has one fixed id
export const ROOM_STATE_ID = 1;
// How long a message's room-activity fan-out waits for the window's other messages, so a burst is one wave
export const ROOM_ACTIVITY_DELAY_MS = 2000;
// How long a failed write the alarm owns (a sent message's index, the room's last-message time) waits before it is
// Retried
export const WRITE_RETRY_DELAY_MS = 30_000;
// How long a queued recount keeps its room's pending mark. By then the job has had every redelivery the queue gives it,
// So a mark still set past it is for a job that dead-lettered, and the next failed write queues another
export const RECONCILE_PENDING_WINDOW_MS = Temporal.Duration.from({
  seconds: QUEUE_CONSUMER_RETRY_DELAY_SECONDS * QueueJobMaxRetriesMap[QueueJob.ReconcileDerivedCount],
}).total("milliseconds");
// The most messages a socket is replayed when it connects with the id it last heard.
// So a long absence cannot hold the connection; the client refreshes its loaded window for anything beyond it
export const MESSAGE_REPLAY_LIMIT = 100;
// The close code a socket gets when its member is removed from the room, in the range an application may use
export const ROOM_MEMBER_REMOVED_CODE = 4003;
