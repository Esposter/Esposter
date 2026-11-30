// The first phase whose level cap reaches the level, which is the ascension a level is only reached at, or undefined
// When no phase does
export const getAscensionOf = (phases: readonly { maxLevel: number }[], level: number): number | undefined => {
  const ascension = phases.findIndex((phase) => phase.maxLevel >= level);
  return ascension === -1 ? undefined : ascension;
};
