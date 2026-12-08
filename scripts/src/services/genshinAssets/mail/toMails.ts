import type { ExcelMailRow } from "#src/models/genshinAssets/mail/ExcelMailRow";
import type { ExcelRewardRow } from "#src/models/genshinAssets/rewards/ExcelRewardRow";
import type { Mail } from "genshin-world";

import { toRewardItems } from "#src/services/genshinAssets/rewards/toRewardItems";

// The keys of a mail row this reader names; a row carrying any other key is one whose meaning is not known. Typed by
// The row, so a key the row gains is an error here until it is named
const MAIL_NAMED_KEYS: Record<keyof ExcelMailRow, true> = {
  contentTextMapHash: true,
  expireDays: true,
  id: true,
  OAOJAGPMNPM: true,
  rewardId: true,
  senderTextMapHash: true,
  titleTextMapHash: true,
  type: true,
};
// The mails the table holds, each with its text ids, its expiry and the items its reward pays. A row carrying a key
// This reader does not name is skipped, and so is one whose reward the table lacks, since it would reach the player
// Without its items; both are counted so the build can say how many it left out
export const toMails = (
  rows: ExcelMailRow[],
  rewardMap: Map<number, ExcelRewardRow>,
): { mails: Mail[]; skipped: number } => {
  const mails: Mail[] = [];
  let skipped = 0;
  for (const row of rows) {
    const reward = row.rewardId ? rewardMap.get(row.rewardId) : undefined;
    const hasUnnamedKey = Object.keys(row).some((key) => !Object.hasOwn(MAIL_NAMED_KEYS, key));
    if (hasUnnamedKey || (row.rewardId && reward === undefined)) {
      skipped++;
      continue;
    }
    mails.push({
      contentTextId: String(row.contentTextMapHash),
      expireDays: row.expireDays,
      id: row.id,
      isStar: row.OAOJAGPMNPM ?? false,
      items: (reward ? toRewardItems(reward) : []).map(({ itemCount, itemId }) => ({ itemId, quantity: itemCount })),
      senderTextId: String(row.senderTextMapHash),
      titleTextId: String(row.titleTextMapHash),
    });
  }
  return { mails, skipped };
};
