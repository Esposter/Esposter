import type { LoginCloudsData } from "#src/models/login/LoginCloudsData";

import { createCloudAtlasTexture } from "genshin-engine";

// The texels each painted cloud's cell is drawn at in its band's atlas
const CLOUD_CELL_SIZE = 256;
// A fitted loop as the record holds it, its points as pairs
const toLoops = (loops: number[][][]): [number, number][][] =>
  loops.map((loop) => loop.map(([x = 0, y = 0]): [number, number] => [x, y]));
// One of the login's cloud bands' painted clouds, drawn once into an atlas of our own
export const createLoginCloudAtlas = ({
  sprites,
}: LoginCloudsData[keyof LoginCloudsData]): ReturnType<typeof createCloudAtlasTexture> =>
  createCloudAtlasTexture(
    sprites.map(({ lit, outline }) => ({ lit: toLoops(lit), outline: toLoops(outline) })),
    CLOUD_CELL_SIZE,
  );
