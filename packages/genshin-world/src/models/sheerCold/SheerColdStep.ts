// What a step of the Sheer Cold gauge reads off the world: whether heat is near the character, whether the character
// Stands in the subzero climate, whether a snowstorm is over it, whether it is swimming, and the ratio the team's
// Anti-colds hold the fill down by
export interface SheerColdStep {
  antiColdRatio: number;
  isHeated: boolean;
  isInCold: boolean;
  isSnowstorm: boolean;
  isSwimming: boolean;
}
