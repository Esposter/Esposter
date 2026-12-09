import type { SurveyExpressionTokenizerState } from "#src/models/SurveyExpressionTokenizerState";

import { SurveyExpressionTokenType } from "#src/models/SurveyExpressionTokenType";
import { checkIsDigitCharacter, takeWhile } from "@esposter/shared";

// A dot joins the digits only when a digit follows it, so `1.` is the number 1 and then a dot the tokenizer refuses
export const readSurveyExpressionNumber = (state: SurveyExpressionTokenizerState): void => {
  const start = state.index;
  takeWhile(state, checkIsDigitCharacter);
  if (state.source.charAt(state.index) === "." && checkIsDigitCharacter(state.source.charAt(state.index + 1))) {
    state.index++;
    takeWhile(state, checkIsDigitCharacter);
  }
  state.tokens.push({
    position: start,
    text: state.source.slice(start, state.index),
    type: SurveyExpressionTokenType.Number,
  });
};
