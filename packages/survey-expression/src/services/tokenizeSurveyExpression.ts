import type { SurveyExpressionToken } from "#src/models/SurveyExpressionToken";
import type { SurveyExpressionTokenizerState } from "#src/models/SurveyExpressionTokenizerState";
import type { SurveyLogicError } from "#src/models/SurveyLogicError";
import type { Result } from "neverthrow";

import { SurveyExpressionTokenType } from "#src/models/SurveyExpressionTokenType";
import { readSurveyExpressionToken } from "#src/services/tokenizer/readSurveyExpressionToken";
import { checkIsWhitespaceCharacter, takeWhile } from "@esposter/shared";
import { err, ok } from "neverthrow";

// Reads the source into its tokens, which end with an end token at the source's length, or returns the first fault
export const tokenizeSurveyExpression = (source: string): Result<SurveyExpressionToken[], SurveyLogicError> => {
  const state: SurveyExpressionTokenizerState = { index: 0, source, tokens: [] };
  takeWhile(state, checkIsWhitespaceCharacter);
  while (state.error === undefined && state.index < source.length) {
    readSurveyExpressionToken(state);
    takeWhile(state, checkIsWhitespaceCharacter);
  }
  if (state.error !== undefined) return err(state.error);

  state.tokens.push({ position: source.length, text: "", type: SurveyExpressionTokenType.End });
  return ok(state.tokens);
};
