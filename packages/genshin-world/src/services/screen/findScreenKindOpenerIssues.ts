import type { ScreenKind } from "#src/models/screen/ScreenKind";
import type { ScreenKindOpener } from "#src/models/screen/ScreenKindOpener";

import { ScreenKinds } from "#src/models/screen/ScreenKind";

// The screen kinds without one way in, or with two: a kind no Paimon menu entry, input action or wheel entry opens, and
// The map does not declare, is unopened; a kind the map declares that one of those opens is claimed twice
export const findScreenKindOpenerIssues = (
  screenKindOpenerMap: Readonly<Partial<Record<ScreenKind, ScreenKindOpener>>>,
  {
    inputActionScreenKinds,
    menuScreenKinds,
    wheelScreenKinds,
  }: {
    inputActionScreenKinds: ReadonlySet<ScreenKind>;
    menuScreenKinds: ReadonlySet<ScreenKind>;
    wheelScreenKinds: ReadonlySet<ScreenKind>;
  },
): { doubleClaimed: ScreenKind[]; unopened: ScreenKind[] } => {
  const tableScreenKinds = new Set([...menuScreenKinds, ...inputActionScreenKinds, ...wheelScreenKinds]);
  return {
    doubleClaimed: ScreenKinds.filter(
      (screenKind) => screenKindOpenerMap[screenKind] !== undefined && tableScreenKinds.has(screenKind),
    ),
    unopened: ScreenKinds.filter(
      (screenKind) => screenKindOpenerMap[screenKind] === undefined && !tableScreenKinds.has(screenKind),
    ),
  };
};
