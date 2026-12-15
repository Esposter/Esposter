import { BloomResize } from "#src/models/genshinParity/passes/BloomResize";
import { DISPLAY_WIDTH } from "#src/services/genshinParity/passes/constants";

// The width a reference's frames are drawn at: the display width, or the reference's own width, which both sides are
// Then resized down from by the same kernel
export const getBloomPageWidth = (resize: BloomResize, referenceWidth: number): number =>
  resize === BloomResize.Display ? DISPLAY_WIDTH : referenceWidth;
