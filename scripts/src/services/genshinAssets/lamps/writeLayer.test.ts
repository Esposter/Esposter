import type { LampLayer } from "#src/models/genshinAssets/lamps/LampLayer";

import { SerializedClassId } from "#src/models/genshinAssets/lamps/SerializedClassId";
import { writeWords } from "#src/services/genshinAssets/lamps/writeWords.test";
import { describe } from "vitest";

const LIGHT_WORDS = 77;
const writeGameObject = (name: string, isActive: boolean): Buffer => {
  const characters = Buffer.alloc(Math.ceil(name.length / 4) * 4);
  characters.write(name);
  return Buffer.concat([writeWords(0, 0, name.length), characters, Buffer.from([0, 0, Number(isActive), 0])]);
};
const writeTransform = (gameObjectId: number, parentId: number, [x, y, z]: [number, number, number]): Buffer => {
  const floats = [0, 0, 0, 1, x, y, z, 1, 1, 1].map((float) => ({ float }));
  return writeWords(0, gameObjectId, 0, ...floats, 0, 0, parentId, 0);
};
// A spot of half a right angle either side of straight ahead, red at half as shown, twice as strong, reaching 10
// Metres, whose shadow stops half of its light and starts a metre off
const writeLight = (gameObjectId: number): Buffer => {
  const words: Parameters<typeof writeWords> = Array.from({ length: LIGHT_WORDS }, () => 0);
  const fields: [offset: number, word: (typeof words)[number]][] = [
    [4, gameObjectId],
    [12, 1],
    [20, { float: 0.5 }],
    [36, { float: 2 }],
    [44, { float: 10 }],
    [48, { float: 90 }],
    [64, 2],
    [76, { float: 0.5 }],
    [88, { float: 1 }],
    [220, { float: 1 }],
    [304, { float: 0.5 }],
  ];
  for (const [offset, word] of fields) words[offset / 4] = word;
  return writeWords(...words);
};
const toObject = (classId: number, pathId: number, bytes: Buffer) => ({
  bytes: bytes.toString("base64"),
  classId,
  pathId: String(pathId),
});
// A layer of one light, a metre up a root ten metres along x, with the scripts beside it
export const writeLayer = (name: string, isActive: boolean, scripts: readonly Buffer[] = []): LampLayer => ({
  cookies: {},
  falloffs: {},
  file: "",
  objects: [
    toObject(SerializedClassId.GameObject, 1, writeGameObject(name, true)),
    toObject(SerializedClassId.GameObject, 2, writeGameObject("", isActive)),
    toObject(SerializedClassId.Transform, 3, writeTransform(1, 0, [10, 0, 0])),
    toObject(SerializedClassId.Transform, 4, writeTransform(2, 3, [0, 1, 0])),
    toObject(SerializedClassId.Light, 5, writeLight(2)),
    ...scripts.map((bytes, index) => toObject(SerializedClassId.MonoBehaviour, index + 6, bytes)),
  ],
});

describe.todo("writeLayer");
