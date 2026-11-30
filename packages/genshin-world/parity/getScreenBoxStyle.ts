import type { CSSProperties } from "vue";

import { SCREEN_BOX_WIDTH } from "#parity/constants";

// The style of the box a screen is mounted in `left` pixels from the window's left edge, the parity page's and the
// Visual suite's alike: a unit is the window's pixel, as the game draws its interface at the window's height
export const getScreenBoxStyle = (left: number): CSSProperties => ({
  height: "100%",
  left: `${left}px`,
  position: "absolute",
  top: 0,
  width: `${SCREEN_BOX_WIDTH}px`,
});
