import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";
import type { ParityPassMeasure } from "#src/models/genshinParity/shared/ParityPassMeasure";
import type { openWitnessPage } from "#src/services/genshinParity/shared/openWitnessPage";

import { mergeParityPassMeasures } from "#src/services/genshinParity/passes/mergeParityPassMeasures";
import { withReferencePage } from "#src/services/genshinParity/shared/withReferencePage";

// Each reference's measure taken on its own witness page, closed once its measure settles, and the notes and readings
// Of every measure gathered in order. The caller fetches the references first
export const measureEachReference = async (
  component: DerivedAssetComponent,
  referenceIds: readonly string[],
  measureReference: (
    referenceId: string,
    openedPage: Awaited<ReturnType<typeof openWitnessPage>>,
  ) => Promise<ParityPassMeasure>,
  width?: number,
  pageRoot?: string,
): Promise<ParityPassMeasure> => {
  const measures: ParityPassMeasure[] = [];
  for (const referenceId of referenceIds)
    measures.push(
      /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: each reference's witness page is its
         own browser render on the GPU, and parallel renders exhaust the free memory each holds */
      await withReferencePage(
        referenceId,
        component,
        (openedPage) => measureReference(referenceId, openedPage),
        width,
        pageRoot,
      ),
    );
  return mergeParityPassMeasures(measures);
};
