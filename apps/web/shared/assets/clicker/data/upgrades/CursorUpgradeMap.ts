import type { Upgrade } from "#shared/models/clicker/data/upgrade/Upgrade";
import type { Except } from "type-fest";

import { getFingersMultiplier } from "#shared/assets/clicker/data/upgrades/CursorUpgradeMap/getFingersMultiplier";
import { getMouseCursorMultiplier } from "#shared/assets/clicker/data/upgrades/CursorUpgradeMap/getMouseCursorMultiplier";
import { EffectType } from "#shared/models/clicker/data/effect/EffectType";
import { Target } from "#shared/models/clicker/data/Target";
import { CursorUpgradeId } from "#shared/models/clicker/data/upgrade/CursorUpgradeId";
import { getKeys } from "@esposter/shared";

const THOUSAND_FINGERS_VALUE = 0.1;
export const CursorUpgradeMap = {
  [CursorUpgradeId.ReinforcedIndexFinger]: {
    ...getMouseCursorMultiplier(),
    flavorDescription: "prod prod",
    price: 1e2,
    unlockConditions: [{ amount: 1, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.CarpalTunnelPreventionCream]: {
    ...getMouseCursorMultiplier(),
    flavorDescription: "it... it hurts to click...",
    price: 5e2,
    unlockConditions: [{ amount: 1, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.Ambidextrous]: {
    ...getMouseCursorMultiplier(),
    flavorDescription: "Look ma, both hands!",
    price: 1e4,
    unlockConditions: [{ amount: 10, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.ThousandFingers]: {
    description: `The mouse and cursors gain **+${THOUSAND_FINGERS_VALUE}** cookies for each non-cursor object owned.`,
    effects: [
      {
        configuration: { targets: [Target.Cursor], type: EffectType.BuildingAdditiveNor },
        targets: [Target.Mouse, Target.Cursor],
        value: THOUSAND_FINGERS_VALUE,
      },
    ],
    flavorDescription: "clickity",
    price: 1e5,
    unlockConditions: [{ amount: 25, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.MillionFingers]: {
    ...getFingersMultiplier(5),
    flavorDescription: "clickityclickity",
    price: 1e7,
    unlockConditions: [{ amount: 50, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.BillionFingers]: {
    ...getFingersMultiplier(10),
    flavorDescription: "clickityclickityclickity",
    price: 1e8,
    unlockConditions: [{ amount: 100, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.TrillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "clickityclickityclickityclickity",
    price: 1e9,
    unlockConditions: [{ amount: 150, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.QuadrillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "clickityclickityclickityclickityclick",
    price: 1e10,
    unlockConditions: [{ amount: 200, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.QuintillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "man, just go click click click click click, it's real easy, man.",
    price: 1e13,
    unlockConditions: [{ amount: 250, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.SextillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "sometimes things just click",
    price: 1e16,
    unlockConditions: [{ amount: 300, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.SeptillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "[cursory flavor text]",
    price: 1e19,
    unlockConditions: [{ amount: 350, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.OctillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "Turns out you **can** quite put your finger on it.",
    price: 1e22,
    unlockConditions: [{ amount: 400, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.NonillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "Only for the freakiest handshakes.",
    price: 1e25,
    unlockConditions: [{ amount: 450, id: Target.Cursor, type: Target.Building }],
  },
  [CursorUpgradeId.DecillionFingers]: {
    ...getFingersMultiplier(20),
    flavorDescription: "If you still can't quite put your finger on it, you must not be trying very hard.",
    price: 1e28,
    unlockConditions: [{ amount: 500, id: Target.Cursor, type: Target.Building }],
  },
} as const satisfies Record<CursorUpgradeId, Except<Upgrade<CursorUpgradeId>, "id">>;
export const CURSOR_UPGRADE_ORDER = getKeys(CursorUpgradeMap).toSorted(
  (left, right) => CursorUpgradeMap[left].price - CursorUpgradeMap[right].price,
);
