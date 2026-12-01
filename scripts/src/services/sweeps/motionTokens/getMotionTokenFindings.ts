import { checkIsOwnTiming } from "#src/services/sweeps/motionTokens/checkIsOwnTiming";
import { TIME_REGEX } from "#src/services/sweeps/motionTokens/constants";
import { getLine } from "#src/services/sweeps/motionTokens/getLine";

export interface MotionTokenFinding {
  line: number;
  text: string;
}
// A transition's timing is a motion token, never a time, an easing or a `steps()` of the component's own, so reduced
// Motion holds it still with the rest. A custom property named for a transition carries the same timing through a
// Variable, so its value is held to the same rule. A keyframe loop keeps a curve of its own, a stepped sweep's
// Included, but its duration and delay are counted in the motion unit, which reduced motion zeroes
const STYLE_BLOCK_REGEX = /<style[^>]*>(?<css>[\s\S]*?)<\/style>/gu;
const TRANSITION_DECLARATION_REGEX =
  /(?<property>transition(?:-duration|-timing-function)?|--transition[\w-]*)\s*:\s*(?<value>[^;]*)/gu;
const ANIMATION_DECLARATION_REGEX = /(?<property>animation(?:-duration|-delay)?)\s*:\s*(?<value>[^;]*)/gu;
const INLINE_TRANSITION_REGEX = /'(?<property>--transition[\w-]*)'\s*:\s*'(?<value>[^']*)'/gu;

export const getMotionTokenFindings = (text: string): MotionTokenFinding[] => {
  const findings: MotionTokenFinding[] = [];
  for (const block of text.matchAll(STYLE_BLOCK_REGEX)) {
    const cssStart = block.index + block[0].indexOf(">") + 1;
    for (const declaration of (block.groups?.css ?? "").matchAll(TRANSITION_DECLARATION_REGEX))
      if (checkIsOwnTiming(declaration.groups?.value ?? ""))
        findings.push({ line: getLine(text, cssStart + declaration.index), text: declaration[0].trim() });
    for (const declaration of (block.groups?.css ?? "").matchAll(ANIMATION_DECLARATION_REGEX))
      if (TIME_REGEX.test(declaration.groups?.value ?? ""))
        findings.push({ line: getLine(text, cssStart + declaration.index), text: declaration[0].trim() });
  }
  for (const inline of text.matchAll(INLINE_TRANSITION_REGEX))
    if (checkIsOwnTiming(inline.groups?.value ?? ""))
      findings.push({ line: getLine(text, inline.index), text: inline[0] });
  return findings;
};
