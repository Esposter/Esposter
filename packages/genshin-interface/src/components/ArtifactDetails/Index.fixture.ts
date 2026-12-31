import { props as artifacts, variants } from "#src/components/CharacterMenu/Artifacts/Index.fixture";

export const props = {
  selectedStats: variants.worn.slotStats[0],
  slotName: artifacts.slotNames[0],
  style: { color: "#fff", width: "calc(var(--unit) * 467)" },
};
