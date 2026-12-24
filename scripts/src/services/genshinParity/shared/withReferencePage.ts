import type { DerivedAssetComponent } from "#src/models/genshinAssets/shared/DerivedAssetComponent";

import { openWitnessPage } from "#src/services/genshinParity/shared/openWitnessPage";
import { withFinalizerAsync } from "@esposter/shared";

// Runs a read over one reference's witness page at the width given, or the structure's, and closes the page once the
// Read settles. The caller fetches the references first. A `pageRoot` is the parity page a run shot its screen on, and
// The props given are laid over the reference's own
export const withReferencePage = async <T>(
  referenceId: string,
  witness: DerivedAssetComponent,
  read: (openedPage: Awaited<ReturnType<typeof openWitnessPage>>) => Promise<T>,
  width?: number,
  pageRoot?: string,
  propOverrides?: Record<string, unknown>,
): Promise<T> => {
  const openedPage = await openWitnessPage(referenceId, witness, width, undefined, propOverrides, pageRoot);
  return withFinalizerAsync(
    () => read(openedPage),
    () => openedPage.close(),
  );
};
