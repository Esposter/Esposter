import type { ArtifactSetBonus } from "#src/models/artifact/ArtifactSetBonus";
import type { PassiveModule } from "#src/models/kit/PassiveModule";

import { Element } from "#src/models/shared/Element";
import { createAuraDamageSetModule } from "#src/services/artifact/sets/createAuraDamageSetModule";
import { takeOne } from "@esposter/shared";

// Thundersoother. Its four-piece bonus raises the DMG its wearer's strikes deal to an enemy under Electro by the
// Table's first param
export const createThundersootherSetModule = (bonus: ArtifactSetBonus): PassiveModule =>
  createAuraDamageSetModule({ amount: takeOne(bonus.params, 0), element: Element.Electro });
