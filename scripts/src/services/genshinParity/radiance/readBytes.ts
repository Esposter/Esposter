import { RGB_CHANNEL_COUNT } from "#src/services/genshinParity/probe/constants";

// A frame's three channel bytes at a pixel
export const readBytes = (frame: Buffer, pixel: number): [number, number, number] => [
  frame[pixel * RGB_CHANNEL_COUNT] ?? 0,
  frame[pixel * RGB_CHANNEL_COUNT + 1] ?? 0,
  frame[pixel * RGB_CHANNEL_COUNT + 2] ?? 0,
];
