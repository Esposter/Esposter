import { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";
import { LayerFolderName } from "#src/models/sweeps/folderLayering/LayerFolderName";

// The kinds each layer folder holds: a folder named for a layer holds that layer's kind and no other.
// Models hold classes, interfaces, types, value sets and zod schemas; services hold exported functions, maps and the
// Constants they read.
export const LayerFolderKindMap: Record<LayerFolderName, readonly FolderLayeringKind[]> = {
  [LayerFolderName.Composables]: [FolderLayeringKind.Composable],
  [LayerFolderName.Models]: [FolderLayeringKind.Model, FolderLayeringKind.Schema],
  [LayerFolderName.Services]: [FolderLayeringKind.Constants, FolderLayeringKind.Service],
  [LayerFolderName.Store]: [FolderLayeringKind.Store],
  [LayerFolderName.Util]: [FolderLayeringKind.Service],
};
