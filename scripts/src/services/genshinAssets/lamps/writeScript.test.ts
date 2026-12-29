import { writeWords } from "#src/services/genshinAssets/lamps/writeWords.test";
import { describe } from "vitest";

// A script's raw export: its game object as a pointer, that it is on, its own script as a pointer, no name, then fields
export const writeScript = (gameObjectId: number, scriptId: string, fields: Buffer): Buffer => {
  const script = Buffer.alloc(8);
  script.writeBigInt64LE(BigInt(scriptId));
  return Buffer.concat([writeWords(0, gameObjectId, 0, 1, 1), script, writeWords(0), fields]);
};

describe.todo("writeScript");
