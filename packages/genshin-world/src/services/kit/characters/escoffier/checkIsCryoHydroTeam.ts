import type { Element } from "#src/models/shared/Element";

import { CRYO_HYDRO_ELEMENTS } from "#src/services/kit/characters/escoffier/constants";
import { countDeployedElements } from "#src/services/party/countDeployedElements";

// Whether the deployed team holds members of Cryo and Hydro alone, and at least one of them
export const checkIsCryoHydroTeam = (deployedElements: readonly (Element | undefined)[] | undefined): boolean =>
  deployedElements !== undefined &&
  deployedElements.length > 0 &&
  countDeployedElements(deployedElements, CRYO_HYDRO_ELEMENTS) === deployedElements.length;
