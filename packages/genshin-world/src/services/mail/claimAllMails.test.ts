import type { FriendshipLevels } from "#src/models/friendship/FriendshipLevels";
import type { Mail } from "#src/models/mail/Mail";
import type { MailboxState } from "#src/models/mail/MailboxState";

import { Currency } from "#src/models/inventory/Currency";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { CurrencyItemIdMap, EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { claimAllMails } from "#src/services/mail/claimAllMails";
import { createParty } from "#src/services/party/createParty";
import { itemRooms } from "#src/store/itemRooms.fixture";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(claimAllMails, () => {
  const MORA_COUNT = 5;
  const deliveredAt = new Date(0).toISOString();
  const PARTY = createParty([TRAVELER_CHARACTER_ID]);
  const FRIENDSHIP_LEVELS: FriendshipLevels = [{ exp: 0, level: 1 }];
  const row = (id: number): Mail => ({
    contentTextId: "contentTextId",
    expireDays: 365,
    id,
    isStar: false,
    items: [{ itemId: CurrencyItemIdMap[Currency.Mora], quantity: MORA_COUNT }],
    senderTextId: "senderTextId",
    titleTextId: "titleTextId",
  });
  const mailRows = new Map([row(1), row(2), row(3)].map((mail) => [mail.id, mail]));
  const STATE: MailboxState = {
    characters: [],
    gainedAdventureExp: 0,
    inventory: EMPTY_INVENTORY,
    mails: [
      { deliveredAt, id: 1, isClaimed: false, isPinned: false, isRead: false },
      { deliveredAt, id: 2, isClaimed: false, isPinned: false, isRead: false },
      { deliveredAt, id: 3, isClaimed: true, isPinned: false, isRead: true },
    ],
    wallet: EMPTY_WALLET,
  };

  // Every unclaimed mail gives its items once, and a mail already claimed gives nothing again
  test("claim all gives every unclaimed mail its items once", () => {
    expect.hasAssertions();

    expect(claimAllMails(STATE, mailRows, {}, new Map(), itemRooms, PARTY, FRIENDSHIP_LEVELS)).toStrictEqual({
      characters: [],
      gainedAdventureExp: 0,
      inventory: EMPTY_INVENTORY,
      mails: [
        { deliveredAt, id: 1, isClaimed: true, isPinned: false, isRead: true },
        { deliveredAt, id: 2, isClaimed: true, isPinned: false, isRead: true },
        { deliveredAt, id: 3, isClaimed: true, isPinned: false, isRead: true },
      ],
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: MORA_COUNT * 2 },
    });
  });

  // A mail held on two deliveries is claimed delivery by delivery, so each gives its items once
  test("claim all gives each delivery of a mail its items once", () => {
    expect.hasAssertions();

    const later = {
      deliveredAt: new Date(Temporal.Duration.from({ milliseconds: 1 }).total("milliseconds")).toISOString(),
      id: 1,
      isClaimed: false,
      isPinned: false,
      isRead: false,
    };

    expect(
      claimAllMails(
        { ...STATE, mails: [takeOne(STATE.mails), later] },
        mailRows,
        {},
        new Map(),
        itemRooms,
        PARTY,
        FRIENDSHIP_LEVELS,
      ),
    ).toStrictEqual({
      characters: [],
      gainedAdventureExp: 0,
      inventory: EMPTY_INVENTORY,
      mails: [
        { deliveredAt, id: 1, isClaimed: true, isPinned: false, isRead: true },
        { deliveredAt: later.deliveredAt, id: 1, isClaimed: true, isPinned: false, isRead: true },
      ],
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: MORA_COUNT * 2 },
    });
  });
});
