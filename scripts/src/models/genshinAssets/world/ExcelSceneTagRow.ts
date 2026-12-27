// A state of one scene's world in the dump's scene tag table, by its name, and whether it holds before a player has
// Changed anything
export interface ExcelSceneTagRow {
  isDefaultValid: boolean;
  sceneId: number;
  sceneTagName: string;
}
