// Moves the index past each character from it that the check accepts, and stops at the source's end. Yields the slice
// That it passed over
export const takeWhile = (
  state: { index: number; source: string },
  checkCharacter: (character: string) => boolean,
): string => {
  const start = state.index;
  while (state.index < state.source.length && checkCharacter(state.source.charAt(state.index))) state.index++;
  return state.source.slice(start, state.index);
};
