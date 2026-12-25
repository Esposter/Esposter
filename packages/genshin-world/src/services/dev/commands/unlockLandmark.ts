import type { DevSaveOutcome } from "#src/models/dev/DevSaveOutcome";
import type { DevSaveTables } from "#src/models/dev/DevSaveTables";
import type { GenshinSave } from "#src/models/save/GenshinSave";

import { DevUnlockKind } from "#src/models/dev/DevUnlockKind";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { createAreaNameMap } from "#src/services/dev/createAreaNameMap";
import { resolveDevName } from "#src/services/dev/resolveDevName";
import { getStatueRegionId } from "#src/services/statue/getStatueRegionId";
import { z } from "zod";

// The `unlock` line: a region or a waypoint, and the name the game shows it under
export const unlockLandmarkArgumentsSchema = z.object({ kind: z.enum(DevUnlockKind), name: z.string().min(1) });

type UnlockLandmarkArguments = z.infer<typeof unlockLandmarkArgumentsSchema>;
// Unlocks a region's Statues of The Seven or a Teleport Waypoint the way the game's activation does.
// Each landmark's id joins the landmarks the save holds unlocked.
// A waypoint is named by the area it stands in, as the map names it.
export const unlockLandmark = (
  save: GenshinSave,
  { kind, name }: UnlockLandmarkArguments,
  tables: Pick<DevSaveTables, "catalogue" | "unlockableLandmarks">,
): DevSaveOutcome => {
  const areaNames = createAreaNameMap(tables.catalogue);
  const regionCandidates = tables.catalogue.regions.flatMap((region) => {
    const landmarkIds = tables.unlockableLandmarks.flatMap(({ id }) =>
      getStatueRegionId(id) === region.id ? [id] : [],
    );
    return landmarkIds.length > 0 ? [{ landmarkIds, name: region.name }] : [];
  });
  const waypointCandidates = tables.unlockableLandmarks.flatMap(({ areaId, id, kind: landmarkKind }) =>
    landmarkKind === LandmarkKind.TeleportWaypoint ? [{ landmarkIds: [id], name: areaNames.get(areaId) ?? "" }] : [],
  );
  const candidates = kind === DevUnlockKind.Region ? regionCandidates : waypointCandidates;
  const resolution = resolveDevName(candidates, ({ name: candidateName }) => candidateName, name, kind);
  if (!resolution.ok) return resolution;

  const { landmarkIds, name: landmarkName } = resolution.entry;
  return {
    ok: true,
    save: { ...save, unlockedLandmarks: [...new Set([...save.unlockedLandmarks, ...landmarkIds])] },
    value: landmarkName,
  };
};
