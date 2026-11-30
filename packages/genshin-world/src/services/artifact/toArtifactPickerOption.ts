import type { Artifact } from "#src/models/artifact/Artifact";
import type { InventoryItem } from "#src/models/inventory/InventoryItem";

// A bag artifact as an option of the artifact pickers: its level as the caption, and its id, name and rarity
export const toArtifactPickerOption = ({
  artifact,
  definition,
  id,
}: {
  artifact: Artifact;
  definition: InventoryItem["definition"];
  id: InventoryItem["id"];
}) => ({ caption: `+${artifact.level}`, id: String(id), name: definition.name, rarity: artifact.rarity });
