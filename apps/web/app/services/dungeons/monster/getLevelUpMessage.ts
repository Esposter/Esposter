import type { Monster } from "#shared/models/dungeons/monster/Monster";

export const getLevelUpMessage = ({ key, statistics }: Monster) => `${key} leveled up to ${statistics.level}!`;
