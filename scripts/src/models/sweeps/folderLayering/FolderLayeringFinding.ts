import type { FolderLayeringFile } from "#src/models/sweeps/folderLayering/FolderLayeringFile";
import type { FolderLayeringReason } from "#src/models/sweeps/folderLayering/FolderLayeringReason";

export interface FolderLayeringFinding {
  directory: string;
  files: FolderLayeringFile[];
  reasons: FolderLayeringReason[];
}
