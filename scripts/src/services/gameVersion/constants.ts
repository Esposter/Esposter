import type { GameVersionCommandKind } from "#src/models/gameVersion/GameVersionCommandKind";

// The kinds of command an update reruns, in the order it runs them: the map every read of the install looks its
// Blocks up in, the city areas a region's extraction reads, the extractions, the exports made from one, the fits that
// Read them and the publishes. A stamped command no kind lists is planned last, under its own heading
export const GAME_VERSION_COMMAND_KINDS: readonly GameVersionCommandKind[] = [
  { heading: "Map", pattern: /^map$/u },
  { heading: "City areas", pattern: /^city-areas$/u },
  { heading: "Extractions", pattern: /^(?:extract|interface|playlist|scene-scripts|genshin:text) /u },
  { heading: "Exports made from an extraction", pattern: /^(?:avatar|clips|inventory|shaders|witness) /u },
  { heading: "Fits", pattern: /^record /u },
  { heading: "Publishes", pattern: /^genshin:data /u },
];
export const UNLISTED_COMMAND_HEADING = "Commands no kind lists";
// The version a stale row names for an output whose stamp could not be read
export const NO_GAME_VERSION = "none";
