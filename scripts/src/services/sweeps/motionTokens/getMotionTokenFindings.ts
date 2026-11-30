export interface MotionTokenFinding {
  line: number;
  text: string;
}

// A transition's timing is a motion token, never a time, an easing or a `steps()` of the component's own, so reduced
// Motion holds it still with the rest. A custom property named for a transition carries the same timing through a
// Variable, as the marquee's did, so its value is held to the same rule. A keyframe loop is an animation, not a
// Transition, and is not read here
const STYLE_BLOCK_REGEX = /<style[^>]*>(?<css>[\s\S]*?)<\/style>/gu;
const TRANSITION_DECLARATION_REGEX =
  /(?<property>transition(?:-duration|-timing-function)?|--transition[\w-]*)\s*:\s*(?<value>[^;]*)/gu;
const INLINE_TRANSITION_REGEX = /'(?<property>--transition[\w-]*)'\s*:\s*'(?<value>[^']*)'/gu;
const TIMING_REGEX = /(?<![\w-])\d*\.?\d+m?s(?![\w-])|\b(?:ease(?:-in|-out|-in-out)?|linear|steps|cubic-bezier)\b/u;

const getLine = (text: string, index: number) => text.slice(0, index).split("\n").length;

export const getMotionTokenFindings = (text: string): MotionTokenFinding[] => {
  const findings: MotionTokenFinding[] = [];
  for (const block of text.matchAll(STYLE_BLOCK_REGEX)) {
    const cssStart = block.index + block[0].indexOf(">") + 1;
    for (const declaration of (block.groups?.css ?? "").matchAll(TRANSITION_DECLARATION_REGEX))
      if (TIMING_REGEX.test(declaration.groups?.value ?? ""))
        findings.push({ line: getLine(text, cssStart + declaration.index), text: declaration[0].trim() });
  }
  for (const inline of text.matchAll(INLINE_TRANSITION_REGEX))
    if (TIMING_REGEX.test(inline.groups?.value ?? ""))
      findings.push({ line: getLine(text, inline.index), text: inline[0] });
  return findings;
};
