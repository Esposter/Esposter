import type { SurveyExpressionTokenizerState } from "#src/models/SurveyExpressionTokenizerState";

import { SurveyExpressionTokenType } from "#src/models/SurveyExpressionTokenType";
import { checkIsSurveyExpressionKeyword } from "#src/services/tokenizer/checkIsSurveyExpressionKeyword";
import { checkIsSurveyExpressionWordCharacter } from "#src/services/tokenizer/checkIsSurveyExpressionWordCharacter";
import { takeWhile } from "@esposter/shared";

// Keywords read in any case, so a keyword's text is lowercased, and `true` and `false` are literals rather than names
export const readSurveyExpressionWord = (state: SurveyExpressionTokenizerState): void => {
  const start = state.index;
  takeWhile(state, checkIsSurveyExpressionWordCharacter);
  const word = state.source.slice(start, state.index);
  const lowercasedWord = word.toLowerCase();
  if (["false", "true"].includes(lowercasedWord))
    state.tokens.push({ position: start, text: lowercasedWord, type: SurveyExpressionTokenType.Boolean });
  else if (checkIsSurveyExpressionKeyword(lowercasedWord))
    state.tokens.push({ position: start, text: lowercasedWord, type: SurveyExpressionTokenType.Operator });
  else state.tokens.push({ position: start, text: word, type: SurveyExpressionTokenType.Identifier });
};
