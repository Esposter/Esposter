import type { FolderLayeringFile } from "#src/models/sweeps/folderLayering/FolderLayeringFile";

import { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";
import { FolderLayeringReason } from "#src/models/sweeps/folderLayering/FolderLayeringReason";
import { LayerFolderName } from "#src/models/sweeps/folderLayering/LayerFolderName";
import { FLAT_FOLDER_LIMIT, LAYERED_KINDS, SHARED_FOLDER_NAME } from "#src/services/sweeps/folderLayering/constants";
import { LayerFolderKindMap } from "#src/services/sweeps/folderLayering/LayerFolderKindMap";
import { basename } from "node:path";

const checkIsLayerFolderName = (name: string): name is LayerFolderName =>
  Object.values(LayerFolderName).some((layerFolderName) => layerFolderName === name);
// Why one folder breaks the layer-placement rule, if it does: layers side by side, more layered files than the
// Flat limit (a shared bucket excepted), or a file of a kind its layer folder's name does not allow
export const getFolderReasons = (directory: string, files: FolderLayeringFile[]): FolderLayeringReason[] => {
  const layeredFiles = files.filter(({ kind }) => LAYERED_KINDS.includes(kind));
  // A kind's layer is the first layer folder that holds it, so a kind two folders share reads as one layer
  const layeredLayers = new Set(
    layeredFiles.map(({ kind }) => Object.entries(LayerFolderKindMap).find(([, kinds]) => kinds.includes(kind))?.[0]),
  );
  const folderName = basename(directory);
  const layerKinds = checkIsLayerFolderName(folderName) ? LayerFolderKindMap[folderName] : undefined;
  const reasons: FolderLayeringReason[] = [];
  if (layeredFiles.length > FLAT_FOLDER_LIMIT && folderName !== SHARED_FOLDER_NAME)
    reasons.push(FolderLayeringReason.Flat);
  if (
    layerKinds !== undefined &&
    files.some(({ kind }) => kind !== FolderLayeringKind.Other && !layerKinds.includes(kind))
  )
    reasons.push(FolderLayeringReason.Misfiled);
  if (layeredLayers.size > 1) reasons.push(FolderLayeringReason.Mixed);
  return reasons;
};
