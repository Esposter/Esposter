import type { FolderLayeringKind } from "#src/models/sweeps/folderLayering/FolderLayeringKind";

export interface FolderLayeringFile {
  kind: FolderLayeringKind;
  name: string;
}
