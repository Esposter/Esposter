import { EnemyKindId } from "genshin-world/definitions";

// Each EnemyKindId's member name, the name the object gives its id, read once rather than scanned per call
const ENEMY_KIND_ID_MEMBERS: ReadonlyMap<EnemyKindId, string> = new Map(
  Object.entries(EnemyKindId).map(([member, id]) => [id, member] as const),
);
// The member of EnemyKindId a kind is written as, the name the object gives its id
export const toEnemyKindIdMember = (kindId: EnemyKindId): string => ENEMY_KIND_ID_MEMBERS.get(kindId) ?? String(kindId);
