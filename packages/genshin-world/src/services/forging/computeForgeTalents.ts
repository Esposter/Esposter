import type { ForgeTalent } from "#src/models/forging/ForgeTalent";

// The forging talents the party's characters give the blacksmith, one for each of them that has one
export const computeForgeTalents = (
  partyCharacterIds: number[],
  forgeTalents: Readonly<Record<number, ForgeTalent>>,
): ForgeTalent[] =>
  partyCharacterIds.flatMap((characterId) => {
    const talent = forgeTalents[characterId];
    return talent ? [talent] : [];
  });
