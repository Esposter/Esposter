import { reputationFunctionSchema } from "#src/models/reputation/ReputationFunction";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The text id of each Reputation function's name, by its function id, as `pnpm -C scripts genshin:assets reputation`
// Publishes them. A level's unlock line is the names of the functions it names
export const readReputationFunctionTextIds = async (gameDataBaseUrl: string): Promise<Record<number, string>> => {
  const functions = await readGameData(gameDataBaseUrl, "reputation/functions", z.array(reputationFunctionSchema));
  return Object.fromEntries(functions.map(({ functionId, nameTextId }) => [functionId, nameTextId]));
};
