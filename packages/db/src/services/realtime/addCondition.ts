import type { AliasDeclaration } from "#src/models/realtime/AliasDeclaration";
import type { ReadContext } from "#src/models/realtime/ReadContext";
import type { ReadReference } from "#src/models/realtime/ReadReference";

import { JsonArrayParam } from "#src/models/shared/JsonArrayParam";
import { addFilters } from "#src/services/realtime/addFilters";
import { addJoins } from "#src/services/realtime/addJoins";
import { addScopeList } from "#src/services/realtime/addScopeList";
import { addScopes } from "#src/services/realtime/addScopes";
import { checkIsStatementLike } from "#src/services/realtime/checkIsStatementLike";
import { getFirstSelectedColumn } from "#src/services/realtime/getFirstSelectedColumn";
import { getOperatorText } from "#src/services/realtime/getOperatorText";
import { getReferenceAt } from "#src/services/realtime/getReferenceAt";
import { toReadColumns } from "#src/services/realtime/toReadColumns";
import { is, Param } from "drizzle-orm";

// A condition is a scope equality, a join or a filter. A `not in` over a subquery removes its rows, so it is a filter,
// And so is any other operator the walker has no fact for. Returns how many chunks after the operator it consumed: the
// Other operand's chunks when it reads that operand as a column of its own, which the walker does not read again, and
// None otherwise
export const addCondition = (
  chunks: unknown[],
  operatorIndex: number,
  reference: ReadReference,
  declarations: AliasDeclaration[],
  context: ReadContext,
) => {
  // A condition under a `not`, or in a branch of an `or`, does not hold the rows its value selects alone, so every
  // Column it names filters its table
  if (context.isNegated || context.isInOr) {
    addFilters(reference.columns, context);
    return 0;
  }

  const operator = getOperatorText(chunks[operatorIndex]);
  const operand = chunks[operatorIndex + 1];
  // A list bound as one JSON array is the IN list over the values it holds, so each value is a scope of the column.
  // Only an IN reads it so: a `not in` over the same list removes the rows it holds, so it filters its table
  const isInList = operator !== undefined && /^in\b/u.test(operator);
  if (is(operand, JsonArrayParam) && isInList) addScopeList(reference, operand.values, context);
  else if (operator === "=" && is(operand, Param))
    addScopes(reference.columns, operand.value, context, reference.isThroughSubquery);
  else if (operator === "=") {
    const other = getReferenceAt(chunks, operatorIndex + 1, declarations, context);
    if (other) {
      addJoins(reference.columns, other.columns, context, { isSubquery: false });
      return 1 + other.length;
    }

    addFilters(reference.columns, context);
  } else if (operator === "in" && Array.isArray(operand)) {
    const values: unknown[] = operand;
    addScopeList(
      reference,
      values.flatMap((value) => (is(value, Param) ? [value.value] : [])),
      context,
    );
  } else if (operator === "in" && checkIsStatementLike(operand)) {
    const selected = getFirstSelectedColumn(operand);
    if (selected) addJoins(reference.columns, toReadColumns(selected, context.derived), context, { isSubquery: true });
    else addFilters(reference.columns, context);
  } else addFilters(reference.columns, context);
  return 0;
};
