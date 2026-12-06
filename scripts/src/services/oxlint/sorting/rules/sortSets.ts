import { defineArrayLiteralRule } from "#src/services/oxlint/sorting/reportArrayLiteral/defineArrayLiteralRule";
import { checkIsSetArgument } from "#src/services/oxlint/sorting/rules/sortSets/checkIsSetArgument";

export default defineArrayLiteralRule(checkIsSetArgument, false);
