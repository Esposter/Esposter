import { GameDataset } from "#src/models/data/GameDataset";

// The game data key a region's relief is published under, one the lock holds once the region's land is drawn
export const getRegionReliefKey = (regionId: string): string => `${GameDataset.Reliefs}/${regionId}.webp`;
