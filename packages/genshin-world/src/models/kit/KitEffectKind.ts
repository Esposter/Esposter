// The kinds a live effect on the deployed team takes, the `kind` each member of the KitEffect union carries
export const KitEffectKind = {
  AntiCold: "antiCold",
  Bubble: "bubble",
  Buff: "buff",
  CrystallizeShard: "crystallizeShard",
  DendroCore: "dendroCore",
  ElementCriticalDamage: "elementCriticalDamage",
  Field: "field",
  Infusion: "infusion",
  PickUp: "pickUp",
  Shield: "shield",
  Stance: "stance",
  Status: "status",
  Summon: "summon",
  Taunt: "taunt",
} as const;
