import type { InterfaceClip } from "#src/models/InterfaceClip";

import { InterfaceClipProperty } from "#src/models/InterfaceClipProperty";
import { InterfaceClipPropertyKeyframeMap } from "#src/services/InterfaceClipPropertyKeyframeMap";

// Plays one of the game's interface clips on a screen through Web Animations: each track animates the element of the
// Root whose `data-clip-target` is its piece's path (the root itself for the empty path), holding its last keyframe
// Once the clip ends. A track whose piece the screen does not draw is skipped. The animations are handed back, for a
// Host to await or to pause and seek as the parity page does
export const playInterfaceClip = (root: HTMLElement, { durationMs, tracks }: InterfaceClip): Animation[] =>
  tracks.flatMap(({ keyframes, property, target }) => {
    const element = target ? root.querySelector<HTMLElement>(`[data-clip-target="${target}"]`) : root;
    if (!element) return [];
    return [
      element.animate(
        keyframes.map(([offset, value]) => ({ ...InterfaceClipPropertyKeyframeMap[property](value), offset })),
        // An offset along x and one along y on the same piece add, as both drive its translation
        {
          composite: property === InterfaceClipProperty.X || property === InterfaceClipProperty.Y ? "add" : "replace",
          duration: durationMs,
          fill: "forwards",
        },
      ),
    ];
  });
