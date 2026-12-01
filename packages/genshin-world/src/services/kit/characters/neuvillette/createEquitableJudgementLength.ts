import type { KitAction } from "#src/models/kit/KitAction";
import type { KitHit } from "#src/models/kit/KitHit";

import { DECIDED_FRAMES } from "#src/services/kit/characters/neuvillette/constants";
import { decideEquitableJudgement } from "#src/services/kit/characters/neuvillette/decideEquitableJudgement";
import { KIT_FRAMES_PER_SECOND } from "#src/services/shared/constants";

// Equitable Judgment's length, decided once its legal evaluation has run over the waves its kit read as it was built
export const createEquitableJudgementLength = (waves: KitHit[]): NonNullable<KitAction["decideLength"]> => ({
  atSeconds: DECIDED_FRAMES / KIT_FRAMES_PER_SECOND,
  decide: (context) => decideEquitableJudgement(context, waves),
});
