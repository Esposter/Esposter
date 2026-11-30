import type { ResumeItem } from "#src/models/resume/ResumeItem";

import { getQueueItems } from "#src/services/resume/getQueueItems";
import { runToolAsync } from "#src/services/resume/runToolAsync";
import { QUEUE_BRANCH, REMOTE_QUEUE_REF } from "#src/services/shared/constants";
import { parseNumbers } from "#src/services/shared/parseNumbers";

export const readQueueItems = async (): Promise<ResumeItem[]> => {
  await runToolAsync("git", ["fetch", "--quiet", "origin", QUEUE_BRANCH]);
  const counts = await runToolAsync("git", ["rev-list", "--left-right", "--count", `${REMOTE_QUEUE_REF}...HEAD`]);
  const [behind = 0, ahead = 0] = parseNumbers(counts.trim().replace(/\s+/u, ","), "queue counts", 2);
  return getQueueItems(ahead, behind);
};
