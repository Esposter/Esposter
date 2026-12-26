/* oxlint-disable sequential-loops/no-await-in-loop -- Order is the contract: each group's fit decides whether the
   search goes on, and fits run one at a time, as runFits runs its fits */
import type { GroundPieceFit } from "#src/models/genshinAssets/fit/GroundPieceFit";

import { ID_SEPARATOR, takeOne } from "@esposter/shared";

// A group of a split's quarters, by their indices in `splitGroundPiece`'s order, where a quarter's bit zero is its east
// Half and its bit one its north half, with the fit of the group as one piece
interface QuarterGroup {
  fit: GroundPieceFit;
  indices: number[];
}
// The groups a split's four quarters are fitted as, from each quarter's fit and `fitGroup`, the fit of any group of
// Them as one piece. A quarter reading under the minimum joins the quarters sharing an edge with it that no group has
// Taken, fewest samples first and the lower index on a tie, and takes the first whose group holds its gate and reads on
// The minimum. A group still under the minimum keeps joining the same way. The union of every quarter with samples is
// The parent, which has already missed, so it is never fitted and each split leaves smaller pieces. A quarter that
// Holds alone stays its own group unless a group it joins holds, and a quarter no group holds is left alone for its own
// Fit to refuse. A quarter or a group whose key is in `refusedKeys` held alone and missed beside its neighbours, so the
// Quarter looks for a group as one under the minimum does, and the group is not taken again. Each group comes back in
// The order of its lowest index
export const groupGroundQuarters = async (
  fits: readonly GroundPieceFit[],
  minimum: number,
  fitGroup: (indices: number[]) => Promise<GroundPieceFit>,
  refusedKeys: ReadonlySet<string> = new Set(),
): Promise<QuarterGroup[]> => {
  const getSampleCount = (quarter: number): number => takeOne(fits, quarter).sampleCount;
  const quarterGroupMap = new Map<number, QuarterGroup>();
  const indicesFitMap = new Map<string, GroundPieceFit>();
  // A group is fitted once, since the search from one quarter and from its sibling reach the same groups
  const getGroupFit = async (indices: number[]): Promise<GroundPieceFit> => {
    const key = indices.join(ID_SEPARATOR);
    const known = indicesFitMap.get(key);
    if (known !== undefined) return known;
    const fit = await fitGroup(indices);
    indicesFitMap.set(key, fit);
    return fit;
  };
  // A group under search, with the siblings it has yet to join, fewest samples first
  const createSearchLevel = (indices: number[]) => ({
    indices,
    siblings: [...new Set(indices.flatMap((index) => [index ^ 1, index ^ 2]))]
      .filter((sibling) => !indices.includes(sibling) && !quarterGroupMap.has(sibling))
      .toSorted(
        (firstSibling, secondSibling) =>
          getSampleCount(firstSibling) - getSampleCount(secondSibling) || firstSibling - secondSibling,
      ),
  });
  // The first group the quarter reaches by joining adjacent quarters one at a time, depth first: a group still under
  // The minimum is searched through its own siblings before the next sibling of the group it joined is tried
  const findGroup = async (quarter: number): Promise<QuarterGroup | undefined> => {
    const levels = [createSearchLevel([quarter])];
    let level = levels.at(-1);
    while (level !== undefined) {
      const sibling = level.siblings.shift();
      if (sibling === undefined) levels.pop();
      else {
        const joined = [...level.indices, sibling].toSorted(
          (firstQuarter, secondQuarter) => firstQuarter - secondQuarter,
        );
        // One that leaves no sampled quarter out is the parent again
        if (fits.some(({ sampleCount }, index) => sampleCount > 0 && !joined.includes(index))) {
          const fit = await getGroupFit(joined);
          if (fit.sampleCount < minimum) levels.push(createSearchLevel(joined));
          else if (fit.isHeld && !refusedKeys.has(fit.key)) return { fit, indices: joined };
        }
      }
      level = levels.at(-1);
    }
    return undefined;
  };
  for (const [quarter, fit] of fits.entries()) {
    if ((fit.sampleCount >= minimum && !refusedKeys.has(fit.key)) || quarterGroupMap.has(quarter)) continue;
    const group = await findGroup(quarter);
    if (group === undefined) continue;
    for (const member of group.indices) quarterGroupMap.set(member, group);
  }
  const groups: QuarterGroup[] = [];
  for (const [quarter, fit] of fits.entries()) {
    const group = quarterGroupMap.get(quarter) ?? { fit, indices: [quarter] };
    // A group is listed at its lowest index, where its first member comes up
    if (group.indices[0] === quarter) groups.push(group);
  }
  return groups;
};
