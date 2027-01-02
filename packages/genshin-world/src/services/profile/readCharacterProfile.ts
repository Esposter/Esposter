import type { ProfileText } from "#src/models/profile/ProfileText";
import type { GameLanguage } from "genshin-text";

import { GameDataset } from "#src/models/data/GameDataset";
import { profileTextSchema } from "#src/models/profile/ProfileText";
import { readGameDataEntry } from "#src/services/data/readGameDataEntry";

// Only the text depends on the selected character and language. Progress comes from the current session.
export const readCharacterProfile = (
  gameDataBaseUrl: string,
  avatarId: number,
  language: GameLanguage,
): Promise<ProfileText> =>
  readGameDataEntry(gameDataBaseUrl, `${GameDataset.Profile}/${language}`, String(avatarId), profileTextSchema);
