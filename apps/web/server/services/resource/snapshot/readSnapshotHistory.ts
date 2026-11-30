import type { Context } from "#server/trpc/context";
import type { SnapshotVersion } from "#shared/models/resource/SnapshotVersion";
import type { ResourceInResource, SnapshotChannel } from "@esposter/db-schema";

import { getSnapshotRetainedSince } from "#shared/services/resource/getSnapshotRetainedSince";

// A channel's history is its version rows, which is what makes the listing one query rather than a walk of a
// Blob prefix. Which one is current is passed in rather than derived, because only the publication row answers
// Which published version is live — no row means nothing is current
export const readSnapshotHistory = async (
  db: Context["db"],
  id: ResourceInResource["id"],
  channel: SnapshotChannel,
  currentVersion?: number,
): Promise<SnapshotVersion[]> => {
  const resourceVersions = await db.query.resourceVersionsInResource.findMany({
    columns: { createdAt: true, snapshotReason: true, summary: true, version: true },
    orderBy: { version: "asc" },
    where: {
      snapshotChannel: { eq: channel },
      createdAt: { gt: getSnapshotRetainedSince(channel) },
      resourceId: { eq: id },
    },
  });
  return resourceVersions.map(({ createdAt, snapshotReason, summary, version }) => ({
    channel,
    isCurrent: version === currentVersion,
    reason: snapshotReason ?? undefined,
    summary,
    takenAt: createdAt,
    version,
  }));
};
