// How much of something shows at a point by a channel of a mask or of the vertices' colour, red, green, blue and alpha,
// Counted from one as the game's materials count them, and all of it where a material names none
export const getChannelShare = (channels: readonly number[] | undefined, channel: number): number =>
  channels?.[channel - 1] ?? 1;
