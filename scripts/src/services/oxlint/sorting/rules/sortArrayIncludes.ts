import { defineArrayLiteralRule } from "#src/services/oxlint/sorting/reportArrayLiteral";
import { checkIsIncludesReceiver } from "#src/services/oxlint/sorting/rules/sortArrayIncludes/checkIsIncludesReceiver";

export default defineArrayLiteralRule(checkIsIncludesReceiver, true);
