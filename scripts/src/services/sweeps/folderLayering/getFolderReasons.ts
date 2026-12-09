import type { FolderLayeringFile } from "#src/models/sweeps/folderLayering/FolderLayeringFile";

import { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";
import { FolderLayeringReason } from "#src/models/sweeps/folderLayering/FolderLayeringReason";
import { FLAT_FOLDER_LIMIT, LAYERED_KINDS, SHARED_FOLDER_NAME } from "#src/services/sweeps/folderLayering/constants";
import { LayerFolderKindMap } from "#src/services/sweeps/folderLayering/LayerFolderKindMap";
import { basename } from "node:path";

// Why one folder breaks the layer-placement rule, if it does: layered kinds side by side, more layered files than the
// Flat limit (a shared bucket excepted), or a file of a kind its layer folder's name does not allow
export const getFolderReasons = (directory: string, files: FolderLayeringFile[]): FolderLayeringReason[] => {
  const layeredFiles = files.filter(({ kind }) => LAYERED_KINDS.includes(kind));
  const layeredKinds = new Set(layeredFiles.map(({ kind }) => kind));
  const folderName = basename(directory);
  const layerKinds = Object.entries(LayerFolderKindMap).find(([name]) => name === folderName)?.[1];
  const reasons: FolderLayeringReason[] = [];
  if (layeredFiles.length > FLAT_FOLDER_LIMIT && folderName !== SHARED_FOLDER_NAME)
    reasons.push(FolderLayeringReason.Flat);
  if (
    layerKinds !== undefined &&
    files.some(({ kind }) => kind !== FolderLayeringKind.Other && !layerKinds.includes(kind))
  )
    reasons.push(FolderLayeringReason.Misfiled);
  if (layeredKinds.size > 1) reasons.push(FolderLayeringReason.Mixed);
  return reasons;
};
