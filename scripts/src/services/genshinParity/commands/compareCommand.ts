/* oxlint-disable sequential-loops/no-await-in-loop -- One device: the parity page shoots one screen at a time on the
   GPU, and parallel renders exhaust the free memory each holds, so each reference and its passes wait on the one before
   */
import type { ParityScore } from "#src/models/genshinParity/reference/ParityScore";
import type { ReferenceEntryPath } from "#src/models/genshinParity/reference/ReferenceEntryPath";
import type { SubCommandsDef } from "citty";

import { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import { ComparisonFailureRecovery } from "#src/models/genshinParity/reference/ComparisonFailureRecovery";
import { MissingReferenceInputKind } from "#src/models/genshinParity/reference/MissingReferenceInputKind";
import { ParityReportRun } from "#src/models/genshinParity/reference/ParityReportRun";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { startFreshPageServer } from "#src/services/genshinParity/page/startFreshPageServer";
import { findReopenedPass } from "#src/services/genshinParity/passes/findReopenedPass";
import { readParityPassRows } from "#src/services/genshinParity/passes/readParityPassRows";
import { classifyComparisonFailure } from "#src/services/genshinParity/reference/classifyComparisonFailure";
import { compareScreen } from "#src/services/genshinParity/reference/compareScreen";
import { DEFAULT_APPROVAL } from "#src/services/genshinParity/reference/constants";
import { getApprovalValue } from "#src/services/genshinParity/reference/getApprovalValue";
import { getLayerComponent } from "#src/services/genshinParity/reference/getLayerComponent";
import { getMissingReferenceInputs } from "#src/services/genshinParity/reference/getMissingReferenceInputs";
import { getWorstCells } from "#src/services/genshinParity/reference/getWorstCells";
import { readReferenceManifest } from "#src/services/genshinParity/reference/readReferenceManifest";
import { writeParityScores } from "#src/services/genshinParity/reference/writeParityScores";
import { fetchReferences } from "#src/services/genshinParity/shared/fetchReferences";
import { getPlannedReferencePath } from "#src/services/genshinParity/shared/getPlannedReferencePath";
import { getReferencePlateFilePath } from "#src/services/genshinParity/shared/getReferencePlateFilePath";
import { ParityReferenceMap } from "#src/services/genshinParity/shared/ParityReferenceMap";
import { roundHundredths } from "#src/services/genshinParity/shared/roundHundredths";
import { parseWholeCount } from "#src/services/shared/parseWholeCount";
import { toRepositoryPath } from "#src/services/shared/toRepositoryPath";
import { getResultAsync, withFinalizerAsync } from "@esposter/shared";
import { defineCommand } from "citty";
import { WITNESS_LAYOUT_FILE_NAME } from "genshin-world/sceneExport";
import { existsSync } from "node:fs";
import { join } from "node:path";

// The worst cells a comparison names by default, the grid's most-differing cells
const DEFAULT_CELL_COUNT = "10";

export const compareCommand: SubCommandsDef[string] = defineCommand({
  args: {
    all: {
      description: "Compare every reference in turn, one whose inputs are not on disk yet reported as not measured",
      type: "boolean",
    },
    cells: {
      default: DEFAULT_CELL_COUNT,
      description: "How many of the grid's worst cells the JSON line of each comparison names",
      required: false,
      type: "string",
    },
    reference: { description: "A reference's id in ParityReferenceMap", required: false, type: "positional" },
    witness: {
      description: "A component whose exports the scene draws in place of its own parts; scored apart from the report",
      options: Object.values(DerivedAssetComponent),
      type: "enum",
    },
  },
  meta: {
    description:
      "Shoot a reference's screen, print its worst cells as one JSON line, write reference, ours and difference, and update its row of the report",
    name: "compare",
  },
  run: async ({ args }) => {
    const cellCount = parseWholeCount(args.cells, "cells", 1);
    const referenceIds = args.all ? Object.keys(ParityReferenceMap) : [args.reference ?? ""];
    const scores: Record<string, ParityScore> = {};
    // The committed images the run found missing, each named with its id and path once the run has written what it
    // Measured
    const missingImages: ReferenceEntryPath[] = [];
    // A page that predates a build of its packages is replaced for this run alone, and the replacement stopped when the
    // Run ends
    const freshPage = await startFreshPageServer();
    const pageRoot = freshPage === undefined ? undefined : `${freshPage.origin}/parity/`;
    await withFinalizerAsync(
      async () => {
        // Fetched first, as each comparison would fetch it, so a reference the wiki holds is measured rather than
        // Reported
        if (args.all) await fetchReferences();
        // Read once for the run, so the loop awaits only its comparison.
        // The held check comes from the manifest, and each held reference's planned path is read here before the loop.
        // A pending screen has no reference to read
        const manifestRows = args.all ? await readReferenceManifest() : [];
        const plannedPaths = new Map(
          await Promise.all(
            referenceIds
              .filter(
                (referenceId) =>
                  ParityReferenceMap[referenceId]?.pending === undefined &&
                  manifestRows.some(({ id }) => id === referenceId),
              )
              .map(async (referenceId) => [referenceId, await getPlannedReferencePath(referenceId)] as const),
          ),
        );
        // One screen is shot at a time, on the one parity page
        for (const referenceId of referenceIds) {
          if (args.all) console.error(`== ${referenceId}`);
          // A pending screen names no reference to score, so the run says why it is unscored and goes on
          const pending = ParityReferenceMap[referenceId]?.pending;
          if (pending !== undefined) {
            console.error(`pending: ${pending}`);
            continue;
          }
          const approval = ParityReferenceMap[referenceId]?.approval ?? DEFAULT_APPROVAL;
          if (args.all) {
            const layerComponent = getLayerComponent(referenceId, args.witness);
            const witnessLayoutPath =
              layerComponent === undefined
                ? undefined
                : join(getComponentDirectory(layerComponent).root, WITNESS_LAYOUT_FILE_NAME);
            // A reference the manifest does not hold has no stored image to measure, so it is named missing rather than
            // Fetched
            const referencePath = plannedPaths.get(referenceId);
            const platePath =
              ParityReferenceMap[referenceId]?.plateSource === undefined
                ? undefined
                : getReferencePlateFilePath(referenceId);
            const missing =
              referencePath === undefined
                ? undefined
                : getMissingReferenceInputs(referencePath, platePath, witnessLayoutPath, existsSync);
            const missingNames =
              missing === undefined
                ? ["reference image in the manifest"]
                : missing.map(({ kind, path }) => `${kind} at ${path}`);
            // A reference not yet measurable keeps its row as the report last had it, and the run goes on to the next
            if (missingNames.length > 0) {
              console.error(`not measured: ${missingNames.join(", ")}`);
              for (const { kind, path } of missing ?? [])
                if (kind === MissingReferenceInputKind.ReferenceImage || kind === MissingReferenceInputKind.Plate)
                  missingImages.push({ id: referenceId, path });
              continue;
            }
          }
          const comparisonResult = await getResultAsync(() => compareScreen(referenceId, args.witness, pageRoot));
          comparisonResult.match(
            ({ cells, score }) => {
              scores[referenceId] = score;
              // The last stdout line of a comparison: its score against its bar and the worst cells of its grid
              console.log(
                JSON.stringify({
                  bar: approval.bar,
                  id: referenceId,
                  score: roundHundredths(score.meanDifference),
                  worst: getWorstCells(cells, cellCount),
                }),
              );
            },
            (error) => {
              // A named reference fails the command as it always did, while `--all` reports the failure and goes on
              if (!args.all) throw error;
              process.exitCode = 1;
              console.error(`failed: ${error.message}`);
              // Each reference's finalizers close its page, so the next one opens a page of its own.
              // A browser that closed is replaced by the browser that page opens in
              if (classifyComparisonFailure(error.message) === ComparisonFailureRecovery.RelaunchAndContinue)
                console.error("the browser closed, so the next reference opens its page on a fresh one");
            },
          );
          // A frame that stands off names the pass its report holds red, as the passes last recorded it: the first one
          // Outside its gate is the one reopened. The passes are not run here, so a compare costs its own frame alone
          const comparedScore = scores[referenceId];
          const component = getLayerComponent(referenceId, args.witness);
          // At the bar is over it, as the approval's own status counts it, and the measure is the one the approval
          // Judges by
          if (
            comparedScore !== undefined &&
            component !== undefined &&
            getApprovalValue(comparedScore, approval) >= approval.bar
          ) {
            const recordedRows = await readParityPassRows(component);
            if (recordedRows.length === 0)
              console.error(`stands off: ${component} has no passes report, so run genshin:parity passes ${component}`);
            else {
              const reopened = findReopenedPass(recordedRows);
              console.error(
                reopened === undefined
                  ? "stands off, and the passes' report holds every pass within its gate: no measure reads the difference"
                  : `stands off: reopens ${reopened}, as the passes' report last recorded it`,
              );
            }
          }
        }
      },
      () => freshPage?.stop(),
    );
    // A witness's scores price the exports, not the scene, so the committed report keeps the scene's own.
    // Only `--all` visits every reference, so it alone is the full run that may drop a row.
    // A single reference's scores are a subset
    if (!args.witness) await writeParityScores(scores, args.all ? ParityReportRun.Full : ParityReportRun.Subset);
    // A missing committed image or plate fails the run, so it is named once the scores of the others are written
    for (const { id, path } of missingImages)
      console.error(`missing committed image: ${id}: ${toRepositoryPath(path)}`);
    if (missingImages.length > 0) process.exitCode = 1;
  },
});
