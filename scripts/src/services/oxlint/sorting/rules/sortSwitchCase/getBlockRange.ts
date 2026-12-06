import type { CaseBlock } from "#src/models/oxlint/sorting/CaseBlock";
import type { Context } from "@oxlint/plugins";

import { getItemRange } from "#src/services/oxlint/sorting/getItemRange";
import { getItemTrailer } from "#src/services/oxlint/sorting/getItemRange/getItemTrailer";

// A block runs from its first case's leading comments through its last case and the comment ending that line
export const getBlockRange = (context: Context, block: CaseBlock): [number, number] => {
  const [firstCase] = block.cases;
  const lastCase = block.cases.at(-1);
  if (!firstCase || !lastCase) return [0, 0];
  const lastCaseEnd = getItemTrailer(context, lastCase).comment?.range[1] ?? getItemRange(context, lastCase)[1];
  return [getItemRange(context, firstCase)[0], lastCaseEnd];
};
