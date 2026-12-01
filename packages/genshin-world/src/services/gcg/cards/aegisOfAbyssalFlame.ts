import type { GcgCardModule } from "#src/models/gcg/GcgCardModule";

const AEGIS_PIERCING_DAMAGE = 1;
// Aegis of Abyssal Flame, a state its character gains: 2 shield points, and once they are depleted, 1 piercing DMG to
// Every opposing character (the wiki's Aegis of Abyssal Flame). The state is then spent
export const aegisOfAbyssalFlame: GcgCardModule = {
  initialUsages: 1,
  onShieldDepleted: (_context, zoneCard) => {
    zoneCard.usages = 0;
    return AEGIS_PIERCING_DAMAGE;
  },
};
