// The figures a screen's crossing is held to, from the move to its settling: the requests, the game data bytes they
// Fetched, the tiles rebuilt over what arrived, and the longest frame, which is checked only on the machine its
// Screen's budget names
export interface CrossingBudget {
  gameDataBytes: number;
  longestFrameMs: number;
  requests: number;
  tileCount: number;
}
