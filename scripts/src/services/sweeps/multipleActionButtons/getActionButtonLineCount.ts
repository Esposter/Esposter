const ACTION_BUTTON_REGEX = /<(?:UiButton|UiIconButton)(?:[\s/>]|$)/u;
// Counts the lines holding an action button, so two buttons on one line count once
export const getActionButtonLineCount = (text: string): number =>
  text.split("\n").filter((line) => ACTION_BUTTON_REGEX.test(line)).length;
