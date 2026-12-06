import { defineArrayLiteralRule } from "#src/services/oxlint/sorting/reportArrayLiteral/defineArrayLiteralRule";
import { checkIsIncludesReceiver } from "#src/services/oxlint/sorting/rules/sortArrayIncludes/checkIsIncludesReceiver";

export default defineArrayLiteralRule(checkIsIncludesReceiver, true);
