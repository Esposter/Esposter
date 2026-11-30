import { GcgDamageKind } from "#src/models/gcg/GcgDamageKind";
import { Element } from "#src/models/shared/Element";

// The element or physical damage each damage effect's name spells: Physic is Physical, and Elec is Electro, the one
// Element its effects spell otherwise than the Element enum
export const GcgEffectDamageNameMap: Map<string, Element | GcgDamageKind> = new Map<string, Element | GcgDamageKind>([
  ["Elec", Element.Electro],
  ["Electric", Element.Electro],
  ["Fire", Element.Pyro],
  ["Grass", Element.Dendro],
  ["Ice", Element.Cryo],
  ["Physic", GcgDamageKind.Physical],
  ["Rock", Element.Geo],
  ["Water", Element.Hydro],
  ["Wind", Element.Anemo],
]);
