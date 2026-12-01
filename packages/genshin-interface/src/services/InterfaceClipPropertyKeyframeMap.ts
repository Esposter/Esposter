import { InterfaceClipProperty } from "#src/models/InterfaceClipProperty";

// A track's value as the CSS property it drives: opacity and scale as they are, an offset as a translation in canvas
// Units with Unity's upward y turned downward
export const InterfaceClipPropertyKeyframeMap: Record<InterfaceClipProperty, (value: number) => Keyframe> = {
  [InterfaceClipProperty.Opacity]: (value) => ({ opacity: value }),
  [InterfaceClipProperty.Scale]: (value) => ({ scale: String(value) }),
  [InterfaceClipProperty.X]: (value) => ({ translate: `calc(var(--canvas-unit) * ${value}) 0` }),
  [InterfaceClipProperty.Y]: (value) => ({ translate: `0 calc(var(--canvas-unit) * ${-value})` }),
};
