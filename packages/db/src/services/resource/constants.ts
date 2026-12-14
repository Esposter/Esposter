// How long a request holds a resource's object lease before another may take it over. Long enough for one version write
// Or collection to finish, short enough that a request which crashed while holding it frees the resource within a
// Minute
export const RESOURCE_OBJECT_LEASE_MS = Temporal.Duration.from({ minutes: 1 }).total("milliseconds");
// How long a request waits for a resource's object lease before it is refused, so a save never queues behind a holder
// For longer than the user will wait for it to finish
export const RESOURCE_OBJECT_LOCK_WAIT_MS = Temporal.Duration.from({ seconds: 10 }).total("milliseconds");
// How long a waiting request pauses between attempts to take the lease
export const RESOURCE_OBJECT_LOCK_RETRY_MS = 100;
