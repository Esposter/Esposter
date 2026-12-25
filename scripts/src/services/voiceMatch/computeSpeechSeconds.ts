import { getFloorDb } from "genshin-persona/src/services/clips/getFloorDb.ts";
import { HOP_SECONDS, SPEECH_FLOOR_DB } from "genshin-persona/src/services/constants.ts";

// How long the clip is speaking for: the frames loud enough to be speech, so the silence a clip is padded with and
// The pauses inside it count for nothing
export const computeSpeechSeconds = (energiesDb: number[]): number => {
  const speechFloorDb = getFloorDb(energiesDb, SPEECH_FLOOR_DB);
  const speechFrames = energiesDb.filter((energyDb) => energyDb >= speechFloorDb);
  return speechFrames.length * HOP_SECONDS;
};
