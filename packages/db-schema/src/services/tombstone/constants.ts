// How long a soft delete's tombstone is kept. The nightly purge removes it past this age, and a client forgets its own
// Copy at the same age, so a key the purge removed starts again at version zero on the client too (the overlay design's
// Tombstones decision)
export const TOMBSTONE_RETENTION_MS = Temporal.Duration.from({ days: 7 }).total("milliseconds");
