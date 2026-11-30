import type { EnemyWeakPoint } from "#src/models/enemy/EnemyWeakPoint";

const WIKI_PAGE_BASE = "https://genshin-impact.fandom.com/wiki/";

// A weak point the wiki states for a kind, cited to the wiki page of that kind, named with underscores for its spaces
export const createEnemyWeakPoint = (kind: string, part: string): EnemyWeakPoint => ({
  kind,
  part,
  source: `${WIKI_PAGE_BASE}${kind.replaceAll(" ", "_")}`,
});
