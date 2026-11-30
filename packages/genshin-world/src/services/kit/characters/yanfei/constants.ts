export const DONE_DEAL_STATUS_ID = "yanfei-done-deal";
// Scarlet Seals last 10 seconds from the last one gained, and Yanfei holds three of them, four from Constellation 6, as
// Gcsim (MIT) yanfei/yanfei.go gives it
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/yanfei/yanfei.go
export const SEAL_SECONDS = 10;
// A seal is a status of its own slot, as a status of one id restarts rather than stacks, so the count is the slots held
export const SEAL_STATUS_IDS = ["yanfei-seal-0", "yanfei-seal-1", "yanfei-seal-2", "yanfei-seal-3"];
