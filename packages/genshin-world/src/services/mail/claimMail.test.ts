import type { Character } from "#src/models/character/Character";
import type { FriendshipLevels } from "#src/models/friendship/FriendshipLevels";
import type { Mail } from "#src/models/mail/Mail";
import type { MailboxState } from "#src/models/mail/MailboxState";
import type { MailSave } from "#src/models/mail/MailSave";

import { CombatTalent } from "#src/models/character/CombatTalent";
import { Currency } from "#src/models/inventory/Currency";
import { TRAVELER_CHARACTER_ID } from "#src/services/character/constants";
import { ADVENTURE_EXP_ITEM_ID } from "#src/services/forging/constants";
import { CurrencyItemIdMap, EMPTY_INVENTORY, EMPTY_WALLET } from "#src/services/inventory/constants";
import { claimMail } from "#src/services/mail/claimMail";
import { COMPANIONSHIP_EXP_ITEM_ID } from "#src/services/originalResin/constants";
import { createParty } from "#src/services/party/createParty";
import { itemRooms } from "#src/store/itemRooms.fixture";
import { assert, describe, expect, test } from "vitest";

describe(claimMail, () => {
  const MORA_COUNT = 5;
  const COMPANIONSHIP_EXP_COUNT = 10;
  const DEPLOYED_CHARACTER_ID = 1;
  const ROW: Mail = {
    contentTextId: "contentTextId",
    expireDays: 365,
    id: 1,
    isStar: false,
    items: [{ itemId: CurrencyItemIdMap[Currency.Mora], quantity: MORA_COUNT }],
    senderTextId: "senderTextId",
    titleTextId: "titleTextId",
  };
  const HELD: MailSave = {
    deliveredAt: new Date(0).toISOString(),
    id: ROW.id,
    isClaimed: false,
    isPinned: false,
    isRead: false,
  };
  const CHARACTER: Character = {
    artifacts: [],
    ascension: 0,
    constellationCount: 0,
    friendshipExp: 0,
    id: DEPLOYED_CHARACTER_ID,
    level: 1,
    stellaFortunaCount: 0,
    talentLevels: {
      [CombatTalent.ElementalBurst]: 1,
      [CombatTalent.ElementalSkill]: 1,
      [CombatTalent.NormalAttack]: 1,
    },
    weapon: { ascension: 0, experience: 0, id: 1, level: 1, refinement: 1 },
  };
  const TRAVELER: Character = { ...CHARACTER, id: TRAVELER_CHARACTER_ID };
  const STATE: MailboxState = {
    characters: [TRAVELER, CHARACTER],
    gainedAdventureExp: 0,
    inventory: EMPTY_INVENTORY,
    mails: [HELD],
    wallet: EMPTY_WALLET,
  };
  const NAMES = {};
  const MATERIAL_DATA_MAP = new Map();
  const PARTY = createParty([TRAVELER_CHARACTER_ID, DEPLOYED_CHARACTER_ID]);
  const FRIENDSHIP_LEVELS: FriendshipLevels = [
    { exp: 0, level: 1 },
    { exp: 100, level: 2 },
  ];

  // A held mail's items reach the wallet once, and the mail is marked claimed and read
  test("claiming a mail gives its items once", () => {
    expect.hasAssertions();

    expect(claimMail(STATE, HELD, ROW, NAMES, MATERIAL_DATA_MAP, itemRooms, PARTY, FRIENDSHIP_LEVELS)).toStrictEqual({
      characters: STATE.characters,
      gainedAdventureExp: 0,
      inventory: EMPTY_INVENTORY,
      mails: [{ ...HELD, isClaimed: true, isRead: true }],
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: MORA_COUNT },
    });
  });

  // A mail already claimed gives nothing when claimed again
  test("a claimed mail cannot be claimed again", () => {
    expect.hasAssertions();

    const claimed = claimMail(STATE, HELD, ROW, NAMES, MATERIAL_DATA_MAP, itemRooms, PARTY, FRIENDSHIP_LEVELS);
    assert.exists(claimed);

    expect(
      claimMail(claimed, HELD, ROW, NAMES, MATERIAL_DATA_MAP, itemRooms, PARTY, FRIENDSHIP_LEVELS),
    ).toBeUndefined();
  });

  // A mail held once per delivery: claiming one delivery leaves the other delivery of the same mail as it was
  test("claiming one delivery of a mail leaves its other delivery as it was", () => {
    expect.hasAssertions();

    const LATER: MailSave = {
      ...HELD,
      deliveredAt: new Date(Temporal.Duration.from({ milliseconds: 1 }).total("milliseconds")).toISOString(),
    };

    expect(
      claimMail(
        { ...STATE, mails: [HELD, LATER] },
        HELD,
        ROW,
        NAMES,
        MATERIAL_DATA_MAP,
        itemRooms,
        PARTY,
        FRIENDSHIP_LEVELS,
      ),
    ).toStrictEqual({
      characters: STATE.characters,
      gainedAdventureExp: 0,
      inventory: EMPTY_INVENTORY,
      mails: [{ ...HELD, isClaimed: true, isRead: true }, LATER],
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: MORA_COUNT },
    });
  });

  // A mail's Adventure EXP is counted for the rank rather than paid into the wallet, so its claim still succeeds
  test("claiming a mail with Adventure EXP counts its EXP for the rank", () => {
    expect.hasAssertions();

    const ADVENTURE_EXP_COUNT = 1;
    const row: Mail = {
      ...ROW,
      items: [...ROW.items, { itemId: ADVENTURE_EXP_ITEM_ID, quantity: ADVENTURE_EXP_COUNT }],
    };

    expect(claimMail(STATE, HELD, row, NAMES, MATERIAL_DATA_MAP, itemRooms, PARTY, FRIENDSHIP_LEVELS)).toStrictEqual({
      characters: STATE.characters,
      gainedAdventureExp: ADVENTURE_EXP_COUNT,
      inventory: EMPTY_INVENTORY,
      mails: [{ ...HELD, isClaimed: true, isRead: true }],
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: MORA_COUNT },
    });
  });

  // A mail's Companionship EXP is given whole to the deployed team, and the Traveler, who has no Companionship, is left
  // as it was
  test("a claimed mail's Companionship EXP goes to the deployed team", () => {
    expect.hasAssertions();

    const row: Mail = {
      ...ROW,
      items: [...ROW.items, { itemId: COMPANIONSHIP_EXP_ITEM_ID, quantity: COMPANIONSHIP_EXP_COUNT }],
    };

    expect(claimMail(STATE, HELD, row, NAMES, MATERIAL_DATA_MAP, itemRooms, PARTY, FRIENDSHIP_LEVELS)).toStrictEqual({
      characters: [TRAVELER, { ...CHARACTER, friendshipExp: COMPANIONSHIP_EXP_COUNT }],
      gainedAdventureExp: 0,
      inventory: EMPTY_INVENTORY,
      mails: [{ ...HELD, isClaimed: true, isRead: true }],
      wallet: { ...EMPTY_WALLET, [Currency.Mora]: MORA_COUNT },
    });
  });
});
