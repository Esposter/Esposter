// One row of the game's loading tip table: the screens it is shown on, comma-separated, its texts, how often it is
// Chosen, and what the player must have reached or finished, or not yet have, to be shown it
export interface LoadingTipRow {
  disableQuestIdList: number[];
  id: number;
  limitOpenState?: string;
  minLevel: number;
  preMainQuestIds?: string;
  preQuestIdList: number[];
  stageID?: number | string;
  tipsDescTextMapHash: number;
  tipsTitleTextMapHash: number;
  weight: number;
}
