import type { ParityScore } from "#src/models/genshinParity/reference/ParityScore";
import type { ParityReference } from "#src/models/genshinParity/shared/ParityReference";

import { ParityReportRun } from "#src/models/genshinParity/reference/ParityReportRun";
import {
  PARITY_SCORES_FORMAT_PATH,
  PARITY_SCORES_HEADER,
  PARITY_SCORES_LAYER_HEADER,
} from "#src/services/genshinParity/reference/constants";
import { placeNewIds } from "#src/services/genshinParity/reference/placeNewIds";
import { readRowKey } from "#src/services/genshinParity/reference/readRowKey";
import { toLayerRow } from "#src/services/genshinParity/reference/toLayerRow";
import { toPendingRow } from "#src/services/genshinParity/reference/toPendingRow";
import { toRow } from "#src/services/genshinParity/reference/toRow";
import { formatText } from "#src/services/shared/formatText";

const LAYER_SEPARATOR = "/";
// The report merged from its lines as they were and the given scores, the one merge both writers (`compare` and
// `approve`) use. A scored reference's row and layers are rewritten, a full run writes a pending screen's row with its
// Reason and no layers, and every other row is kept as it was. A subset run lists the rows in the report's own order, a
// New reference placed in the references' order; a full run lists every reference in the references' order and drops
// The rows of a reference the map no longer holds
export const mergeParityScores = (
  lines: readonly string[],
  scores: Readonly<Record<string, ParityScore>>,
  referenceIds: readonly string[],
  references: Readonly<Record<string, ParityReference>>,
  run: ParityReportRun,
): string => {
  const rowMap = new Map(
    lines.flatMap((line) => {
      const key = readRowKey(line);
      return key ? [[key, line] as const] : [];
    }),
  );
  const isFullRun = run === ParityReportRun.Full;
  const checkIsPending = (referenceId: string): boolean => references[referenceId]?.pending !== undefined;
  // A pending screen's row is the map's own statement, so only the full run writes it, and a subset run leaves it as it
  // Was
  const order = isFullRun
    ? referenceIds.filter(
        (referenceId) => scores[referenceId] !== undefined || checkIsPending(referenceId) || rowMap.has(referenceId),
      )
    : placeNewIds(
        [...rowMap.keys()].filter((key) => !key.includes(LAYER_SEPARATOR)),
        referenceIds.filter((referenceId) => scores[referenceId] !== undefined && !rowMap.has(referenceId)),
        referenceIds,
      );
  const rows = order.flatMap((referenceId) => {
    const reference = references[referenceId];
    if (isFullRun && reference?.pending !== undefined)
      return [toPendingRow(referenceId, reference.screen, reference.pending)];
    const score = scores[referenceId];
    if (score) return [toRow(referenceId, score)];
    const row = rowMap.get(referenceId);
    return row ? [row] : [];
  });
  // A reference scored again replaces every layer row it had, so a family it no longer draws leaves none behind, and a
  // Scene whose layers were not measured keeps the rows it had
  const layerRows = order.flatMap((referenceId) => {
    const layers = scores[referenceId]?.layers;
    if (layers) return layers.map((layer) => toLayerRow(`${referenceId}${LAYER_SEPARATOR}${layer.name}`, layer));
    if (isFullRun && checkIsPending(referenceId)) return [];
    return [...rowMap].flatMap(([key, line]) => (key.startsWith(`${referenceId}${LAYER_SEPARATOR}`) ? [line] : []));
  });
  const layerLines = layerRows.length > 0 ? [...PARITY_SCORES_LAYER_HEADER, ...layerRows] : [];
  // The text the formatter commits for this report, so a write formats to itself and a diff shows only the rows that
  // Moved
  return formatText(PARITY_SCORES_FORMAT_PATH, `${[...PARITY_SCORES_HEADER, ...rows, ...layerLines].join("\n")}\n`);
};
