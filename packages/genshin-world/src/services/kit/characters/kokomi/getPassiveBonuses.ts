import { Attribute } from "#src/models/character/Attribute";

// Flawless Strategy, Kokomi's passive she holds from the start, as its text gives it: 25% Healing Bonus, and a CRIT
// Rate decreased by 100%
const FLAWLESS_STRATEGY_HEALING_BONUS = 0.25;
const FLAWLESS_STRATEGY_CRITICAL_RATE = -1;

// Flawless Strategy's Healing Bonus and CRIT Rate, which she holds from the start
export const getPassiveBonuses = (): { amount: number; attribute: Attribute }[] => [
  { amount: FLAWLESS_STRATEGY_HEALING_BONUS, attribute: Attribute.HealingBonus },
  { amount: FLAWLESS_STRATEGY_CRITICAL_RATE, attribute: Attribute.CriticalRate },
];
