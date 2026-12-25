import { Element } from "#src/models/shared/Element";
import { RegionId } from "#src/models/shared/RegionId";

// The element the Traveler takes from each region's statue. Natlan's waits until its quest step the wiki names is read
// And Nod-Krai's statues give none, so a resonance in either leaves the Traveler's element as the last region gave it
export const RegionIdTravelerElementMap: Readonly<Record<RegionId, Element | undefined>> = {
  [RegionId.Fontaine]: Element.Hydro,
  [RegionId.Inazuma]: Element.Electro,
  [RegionId.Liyue]: Element.Geo,
  [RegionId.Mondstadt]: Element.Anemo,
  [RegionId.Natlan]: undefined,
  [RegionId.NodKrai]: undefined,
  [RegionId.Snezhnaya]: Element.Cryo,
  [RegionId.Sumeru]: Element.Dendro,
};
