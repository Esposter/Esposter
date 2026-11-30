import type { EnemyWeakPoint } from "#src/models/enemy/EnemyWeakPoint";

import { EnemyFamily } from "#src/models/enemy/EnemyFamily";
import { createEnemyWeakPoint } from "#src/services/enemy/createEnemyWeakPoint";

// The weak points the wiki states for the Ruin machines, the Automatons family, each part cited to the page of
// Its kind. Keyed by family, as checkHasEnemyWeakPoints reads it; exposure conditions per kind are not modelled
export const EnemyFamilyWeakPointsMap: Partial<Record<EnemyFamily, readonly EnemyWeakPoint[]>> = {
  [EnemyFamily.Automatons]: [
    createEnemyWeakPoint("Ruin Guard", "glowing eye"),
    createEnemyWeakPoint("Ruin Guard", "socket on its back"),
    createEnemyWeakPoint("Ruin Hunter", "glowing eye, exposed only when airborne"),
    createEnemyWeakPoint("Ruin Scout", "core, exposed during its headbutt"),
    createEnemyWeakPoint("Ruin Sentinel", "core, exposed during certain attacks"),
    createEnemyWeakPoint("Ruin Grader", "core in its head, exposed during certain attacks"),
    createEnemyWeakPoint("Ruin Grader", "cores in both feet, exposed during certain attacks"),
    createEnemyWeakPoint("Ruin Grader", "eye, exposed during certain attacks"),
    createEnemyWeakPoint("Ruin Drake", "weak spots, exposed during specific attacks"),
  ],
};
