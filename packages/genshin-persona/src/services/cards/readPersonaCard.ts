import type { PersonaCard } from "#src/models/PersonaCard";

import { readPersonaModule } from "#src/services/cards/readPersonaModule";
import { PERSONA_CARDS_DIRECTORY } from "#src/services/constants";

export const readPersonaCard = (name: string): Promise<PersonaCard | undefined> =>
  readPersonaModule<PersonaCard>(PERSONA_CARDS_DIRECTORY, name);
