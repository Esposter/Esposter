import { ArchiveSection } from "#src/models/archive/ArchiveSection";
import { ItemCategory } from "genshin-interface";

// The section a bag item opens an entry of, by its tab: a weapon opens its Equipment entry, and every other item its
// Materials entry, one the bag draws in no tab among them. An artifact opens none, since an artifact set waits on the
// Set its bag entries are not yet kept with
export const getItemArchiveSection = (category: ItemCategory | undefined): ArchiveSection | undefined => {
  if (category === ItemCategory.Artifact) return undefined;
  else return category === ItemCategory.Weapon ? ArchiveSection.Equipment : ArchiveSection.Materials;
};
