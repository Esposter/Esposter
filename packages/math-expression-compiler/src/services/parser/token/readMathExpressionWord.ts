import type { MathExpressionParserState } from "#src/models/parser/MathExpressionParserState";

import { MathExpressionTokenType } from "#src/models/parser/MathExpressionTokenType";
import { checkIsWordCharacter } from "#src/services/parser/token/checkIsWordCharacter";
import { NAMED_DELIMITERS } from "#src/services/parser/token/constants";
import { takeWhile } from "@esposter/shared";

export const readMathExpressionWord = (state: MathExpressionParserState): void => {
  state.token = takeWhile(state, checkIsWordCharacter);
  state.tokenType = NAMED_DELIMITERS.has(state.token)
    ? MathExpressionTokenType.Delimiter
    : MathExpressionTokenType.Symbol;
};
