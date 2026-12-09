import type { MathExpressionParserState } from "#src/models/parser/MathExpressionParserState";

import { MathExpressionTokenType } from "#src/models/parser/MathExpressionTokenType";
import { getMathExpressionCharacter } from "#src/services/parser/token/getMathExpressionCharacter";
import { MathExpressionRadixMap } from "#src/services/parser/token/MathExpressionRadixMap";
import { readRadixNumber } from "#src/services/parser/token/readRadixNumber";
import { takeExponent } from "#src/services/parser/token/takeExponent";
import { checkIsDigitCharacter, takeWhile } from "@esposter/shared";

export const readMathExpressionNumber = (state: MathExpressionParserState): void => {
  const prefix = getMathExpressionCharacter(state, 1);
  const radixEntry = MathExpressionRadixMap[prefix];
  if (getMathExpressionCharacter(state, 0) === "0" && radixEntry !== undefined) {
    readRadixNumber(state, prefix, radixEntry.digit);
    return;
  }

  const start = state.index;
  takeWhile(state, checkIsDigitCharacter);
  if (getMathExpressionCharacter(state, 0) === ".") {
    state.index++;
    takeWhile(state, checkIsDigitCharacter);
  }
  state.token = takeExponent(state, state.source.slice(start, state.index));
  state.tokenType = MathExpressionTokenType.Number;
};
