import type { ArchiveViewpoint } from "#src/models/archive/ArchiveViewpoint";

import { SceneGroupSource } from "#src/models/sceneGroup/SceneGroupSource";
import { describe } from "vitest";

// The made-up viewpoint and place the archive suites share, with made-up ids, so they read no game data
export const TEST_VIEWPOINT = {
  configId: 90_011,
  groupId: 90_010,
  id: 90_021,
  nameTextId: "90031",
} satisfies ArchiveViewpoint;
export const TEST_PLACE = { position: { x: 1, z: 2 }, source: SceneGroupSource.OfficialMap };

describe.todo("constants");
