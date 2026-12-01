import { Element } from "#src/models/shared/Element";
import { takeOne } from "@esposter/shared";
import { ElementColorMap } from "genshin-text";

// Provisional: the colour a thing with an element on it shows, the game's own hue for each element as its interface
// Paints the element's name, read from genshin-text's table of those hues.
// Until the Elemental Sight clip in the roadmap's References sought list measures the Highlight's colours
export const ElementSightColorMap: Record<Element, string> = {
  [Element.Anemo]: takeOne(ElementColorMap, "Anemo"),
  [Element.Cryo]: takeOne(ElementColorMap, "Cryo"),
  [Element.Dendro]: takeOne(ElementColorMap, "Dendro"),
  [Element.Electro]: takeOne(ElementColorMap, "Electro"),
  [Element.Geo]: takeOne(ElementColorMap, "Geo"),
  [Element.Hydro]: takeOne(ElementColorMap, "Hydro"),
  [Element.Pyro]: takeOne(ElementColorMap, "Pyro"),
};
