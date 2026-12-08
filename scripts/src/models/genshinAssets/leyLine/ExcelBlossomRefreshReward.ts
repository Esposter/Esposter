// One reward a blossom refresh lists, under the dump's own key names: previewReward is the reward preview a claim draws
// From, and dropId is the server's own id, which the client holds no row for and no reader reads
export interface ExcelBlossomRefreshReward {
  dropId: number;
  previewReward: number;
}
