import { SoundBankObjectType } from "#src/models/genshinAssets/music/SoundBankObjectType";

// Every kind of hierarchy object a game mix reads: each type the bank names
export const MixSoundBankObjectTypes: ReadonlySet<SoundBankObjectType> = new Set(Object.values(SoundBankObjectType));
