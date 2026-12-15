import type { SrgbColor } from "#shared/models/shared/SrgbColor";

import { MAX_COLOR_CHANNEL } from "#src/services/shared/constants";

// The sRGB channels of a six-digit hex colour, each from 0 to 1
export const getSrgbColor = (hexColor: string): SrgbColor => [
  Number.parseInt(hexColor.slice(1, 3), 16) / MAX_COLOR_CHANNEL,
  Number.parseInt(hexColor.slice(3, 5), 16) / MAX_COLOR_CHANNEL,
  Number.parseInt(hexColor.slice(5, 7), 16) / MAX_COLOR_CHANNEL,
];
