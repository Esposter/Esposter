import type { Enemy } from "#src/models/enemy/Enemy";

import { Element } from "#src/models/shared/Element";
import { AuraElementMap } from "#src/services/combat/aura/AuraElementMap";

// The elements an absorb check takes, in gcsim's AbsorbCheck priority, each held by any aura AuraElementMap shows as
// That element, as gcsim's AuraContains reads them
// https://github.com/genshinsim/gcsim/blob/v2.47.2/pkg/core/combat/absorb.go
// https://github.com/genshinsim/gcsim/blob/v2.47.2/pkg/reactable/reactable.go
const ABSORBED_ELEMENT_PRIORITY: readonly Element[] = [Element.Pyro, Element.Hydro, Element.Electro, Element.Cryo];
// The element an absorb check takes from the enemies it reaches: the first of the four in priority any of them holds,
// Whichever enemy holds it, as gcsim walks its priority ahead of its enemies, or none when none holds one
export const findAbsorbedElement = (reachedEnemies: readonly Pick<Enemy, "elementalState">[]): Element | undefined =>
  ABSORBED_ELEMENT_PRIORITY.find((element) =>
    reachedEnemies.some(({ elementalState: { auraTypeAuraMap } }) =>
      [...auraTypeAuraMap.keys()].some((auraType) => AuraElementMap[auraType] === element),
    ),
  );
