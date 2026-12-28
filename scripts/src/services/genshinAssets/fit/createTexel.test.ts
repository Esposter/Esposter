import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { describe } from "vitest";

// A texture of one texel, whose bytes are the channels given
export const createTexel = (...texel: number[]): Texture => ({
  data: Buffer.from(texel),
  info: { channels: texel.length, height: 1, width: 1 },
});

describe.todo("createTexel");
