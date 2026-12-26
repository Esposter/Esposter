import type { LoadingTipRow } from "#src/models/genshinAssets/loadingScreens/LoadingTipRow";

// Whether a tip is anyone's to read. The rest name what a player must have finished or reached first, and are left out
// Rather than shown before their story
export const checkIsUnconditioned = ({
  disableQuestIdList,
  limitOpenState,
  minLevel,
  preMainQuestIds,
  preQuestIdList,
}: LoadingTipRow): boolean =>
  !(disableQuestIdList.length > 0 || limitOpenState || minLevel || preMainQuestIds || preQuestIdList.length > 0);
