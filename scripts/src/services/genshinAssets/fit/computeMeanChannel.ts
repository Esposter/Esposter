import type { Texture } from "#src/models/genshinAssets/fit/Texture";

import { BYTE } from "#src/services/shared/constants";

// The mean of one channel of a texture that holds values and not colours, from none to all
export const computeMeanChannel = ({ data, info }: Texture, channel: number): number => {
  let sum = 0;
  for (let offset = channel; offset < data.length; offset += info.channels) sum += data[offset] ?? 0;
  return sum / (info.width * info.height * BYTE);
};
