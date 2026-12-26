import type { GroundPiece } from "#src/models/genshinAssets/fit/GroundPiece";
import type { GroundPieceFit } from "#src/models/genshinAssets/fit/GroundPieceFit";
import type { GroundPiecesFit } from "#src/models/genshinAssets/fit/GroundPiecesFit";
import type { GroundSource } from "#src/models/genshinAssets/fit/GroundSource";
import type { RegionGroundFit } from "#src/models/genshinAssets/fit/RegionGroundFit";
import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { GroundPieceArea } from "#src/models/genshinAssets/shared/GroundPieceArea";
import type { RegionGround } from "genshin-world";

import { mergeGameDataBuilds } from "#src/services/gameData/mergeGameDataBuilds";
import { checkComposedGroundPieces } from "#src/services/genshinAssets/fit/checkComposedGroundPieces";
import { checkHasOutline } from "#src/services/genshinAssets/fit/checkHasOutline";
import { checkIsSurfaceArea } from "#src/services/genshinAssets/fit/checkIsSurfaceArea";
import { fitGroundPiece } from "#src/services/genshinAssets/fit/fitGroundPiece";
import { fitGroundPieces } from "#src/services/genshinAssets/fit/fitGroundPieces";
import { limitGroundResiduals } from "#src/services/genshinAssets/fit/limitGroundResiduals";
import { toGroundPiece } from "#src/services/genshinAssets/fit/toGroundPiece";

// A region's ground fitted in pieces, all or nothing: its pieces publish only when every one of its surface areas
// Holds, since a region swaps its plateau for them only then. A surface area with no outline has no piece, so the
// Plateau's ground under it would be a hole once the plateau is retired, and it holds the region back the same way. An
// Area on another layer carries its own terrain, so it is neither fitted nor counted. Each held piece is then read
// Through the composition the world lays, with the region's other pieces over Windrise's base: a residual that carries
// Its piece past its gate there is held down to the room the gate leaves. A piece whose composed bar still misses is
// Split as one whose own bar misses is, and the region read again, until every piece holds beside its neighbours or
// One is too small to split, which holds the region back
export const fitRegionGroundPieces = async (
  region: DerivedAssetComponent,
  areas: GroundPieceArea[],
  source: Promise<GroundSource>,
  readBase: () => Promise<[RegionGround, ...RegionGround[]]>,
): Promise<RegionGroundFit> => {
  const groundSource = await source;
  const surfaceAreas = areas.filter((area) => checkIsSurfaceArea(area));
  const outlinedAreas = surfaceAreas.filter((area) => checkHasOutline(area));
  const composedRegion = { areas: outlinedAreas, id: region };
  const splitKeys = new Set<string>();
  // Each piece's fit by its key, kept so a region read again fits only the pieces a split adds
  const pieceFitMap = new Map<string, GroundPieceFit>();
  const fitPiece = async (piece: GroundPiece): Promise<GroundPieceFit> => {
    const fit = pieceFitMap.get(piece.key) ?? (await fitGroundPiece(piece, groundSource));
    pieceFitMap.set(piece.key, fit);
    return fit;
  };
  const pieceMap = new Map<string, GroundPiecesFit>();
  /* oxlint-disable sequential-loops/no-await-in-loop -- One device: a piece's compute holds the thread, as runFits runs
     its fits one at a time */
  for (const area of outlinedAreas) pieceMap.set(area.id, await fitGroundPieces(toGroundPiece(region, area), fitPiece));
  const base = [...pieceMap.values()].some(({ held }) => held.length > 0) ? await readBase() : undefined;
  const compose = () => {
    const fitted = [...pieceMap.values()].flatMap(({ held }) => held);
    if (!base) return { checks: [], limitedFitMap: new Map<string, GroundPieceFit>() };
    const limitedFitMap = new Map(
      limitGroundResiduals(base, composedRegion, fitted).map((fit) => [fit.key, fit] as const),
    );
    const held = fitted.map((fit) => limitedFitMap.get(fit.key) ?? fit);
    return { checks: checkComposedGroundPieces(base, composedRegion, held), limitedFitMap };
  };
  let { checks, limitedFitMap } = compose();
  for (let missed = checks.filter(({ isHeld }) => !isHeld); missed.length > 0;) {
    const missedKeys = new Set(missed.map(({ fit }) => fit.key));
    for (const key of missedKeys) splitKeys.add(key);
    for (const area of outlinedAreas) {
      if (!pieceMap.get(area.id)?.held.some(({ key }) => missedKeys.has(key))) continue;
      pieceMap.set(area.id, await fitGroundPieces(toGroundPiece(region, area), fitPiece, splitKeys));
    }
    ({ checks, limitedFitMap } = compose());
    missed = checks.filter(({ isHeld }) => !isHeld);
  }
  /* oxlint-enable sequential-loops/no-await-in-loop */
  const pieces = Array.from(pieceMap, ([areaId, piece]) => ({ areaId, ...piece }));
  const reasons = [
    ...pieces.filter(({ isRefused }) => isRefused).map(({ areaId }) => `${areaId} refused`),
    ...surfaceAreas.filter((area) => !checkHasOutline(area)).map(({ id }) => `${id} has no outline`),
  ];
  return {
    isQualified: reasons.length === 0,
    pieces: pieces.map(({ areaId, build, held: areaFits }) => {
      const areaKeys = new Set(areaFits.map(({ key }) => key));
      return {
        areaId,
        build: mergeGameDataBuilds([
          build,
          ...[...limitedFitMap.values()].filter(({ key }) => areaKeys.has(key)).map((fit) => fit.build),
          {
            notes: checks
              .filter(({ fit }) => areaKeys.has(fit.key))
              .map(
                ({ bar, fit, gate }) =>
                  `${fit.key}: composed with the region's pieces laid over the base, ${bar} metres RMS over its ${fit.sampleCount} samples against its gate's ${gate}, held`,
              ),
            objects: {},
          },
        ]),
      };
    }),
    reason: reasons.join(", "),
  };
};
