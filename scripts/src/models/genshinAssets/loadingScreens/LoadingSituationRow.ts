// One row of the game's loading situation table: a screen the game loads behind, by what it loads for, the scenes and
// The level-one areas it is shown on the way into, the picture it draws and the id its tips name it by
export interface LoadingSituationRow {
  area1ID: number[];
  loadingSituationType: string;
  picPath: string;
  sceneID: number[];
  stageID: number;
}
