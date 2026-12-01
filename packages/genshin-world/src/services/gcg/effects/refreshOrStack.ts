// A count placed again: a card that stacks it (it names the most it holds) adds its starting count up to that most,
// And one that does not is refreshed to its starting count, as the game does, rather than adding a second
export const refreshOrStack = (current: number, starting: number | undefined, most: number | undefined): number =>
  most === undefined ? (starting ?? 0) : Math.min(most, current + (starting ?? 0));
