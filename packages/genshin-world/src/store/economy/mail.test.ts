import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Mail } from "#src/models/mail/Mail";
import type { MailSave } from "#src/models/mail/MailSave";
import type { readBirthdayMailRows } from "#src/services/mail/readBirthdayMailRows";
import type { readMailMaxCount } from "#src/services/mail/readMailMaxCount";
import type { readMailRows } from "#src/services/mail/readMailRows";
import type { readMailText } from "#src/services/mail/readMailText";

import { Currency } from "#src/models/inventory/Currency";
import { MaterialType } from "#src/models/inventory/MaterialType";
import { ScreenKind } from "#src/models/screen/ScreenKind";
import { CurrencyItemIdMap } from "#src/services/inventory/constants";
import { sortMails } from "#src/services/mail/sortMails";
import { flushReads } from "#src/services/shared/flushReads.test";
import { GAME_TIME_ZONE } from "#src/services/time/constants";
import { useWorldMailStore } from "#src/store/economy/mail";
import { startTestWorldFriendship } from "#src/store/progression/friendship.fixture";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldScreenStore } from "#src/store/session/screen";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { noop, takeOne } from "@esposter/shared";
import { afterEach, describe, expect, test, vi } from "vitest";
import { nextTick, shallowRef } from "vue";

type BirthdayMailRows = Awaited<ReturnType<typeof readBirthdayMailRows>>;

const { readBirthdayMailRowsMock, readMailMaxCountMock, readMailRowsMock, readMailTextMock } = vi.hoisted(() => ({
  readBirthdayMailRowsMock: vi.fn<typeof readBirthdayMailRows>(),
  readMailMaxCountMock: vi.fn<typeof readMailMaxCount>(),
  readMailRowsMock: vi.fn<typeof readMailRows>(),
  readMailTextMock: vi.fn<typeof readMailText>(),
}));

vi.mock(import("#src/services/mail/readBirthdayMailRows"), () => ({ readBirthdayMailRows: readBirthdayMailRowsMock }));
vi.mock(import("#src/services/mail/readMailMaxCount"), () => ({ readMailMaxCount: readMailMaxCountMock }));
vi.mock(import("#src/services/mail/readMailRows"), () => ({ readMailRows: readMailRowsMock }));
vi.mock(import("#src/services/mail/readMailText"), () => ({ readMailText: readMailTextMock }));

const createHeld = (id: number): MailSave => ({
  deliveredAt: new Date(0).toISOString(),
  id,
  isClaimed: false,
  isPinned: false,
  isRead: false,
});

// A mailbox whose birthday read is still in flight, on a session that has become ready
const startLoadInFlight = () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(noop);
  const birthdayMailRowsRead = Promise.withResolvers<BirthdayMailRows>();
  readBirthdayMailRowsMock.mockClear().mockReturnValueOnce(birthdayMailRowsRead.promise);
  readMailRowsMock.mockResolvedValueOnce(new Map());
  readMailMaxCountMock.mockResolvedValueOnce(100);
  readMailTextMock.mockResolvedValueOnce({});
  const worldSessionStore = startTestWorldSession();
  const worldMailStore = useWorldMailStore();
  worldMailStore.start({ mails: [] });
  worldSessionStore.markWorldReady();

  return { birthdayMailRowsRead, consoleError, worldMailStore, worldSessionStore };
};

describe(useWorldMailStore, () => {
  const MORA_COUNT = 5;
  const MATERIAL_ID = 900_001;
  const MATERIAL: MaterialData = {
    id: MATERIAL_ID,
    materialType: MaterialType.Consume,
    nameTextId: "1",
    rank: 1,
    rarity: 1,
    stackLimit: 99,
  };
  const MORA_ROW: Mail = {
    contentTextId: "1",
    expireDays: 1,
    id: 1,
    isStar: false,
    items: [{ itemId: CurrencyItemIdMap[Currency.Mora], quantity: MORA_COUNT }],
    senderTextId: "2",
    titleTextId: "3",
  };
  const OVERFLOW_ROW: Mail = { ...MORA_ROW, id: 2, items: [{ itemId: MATERIAL_ID, quantity: 100_000 }] };
  const setUpMailbox = (row: Mail, ...otherRows: Mail[]) => {
    const getWorldNow = vi.fn<() => Temporal.Instant>(() => Temporal.Instant.fromEpochMilliseconds(0));
    const worldSessionStore = startTestWorldSession({
      getWorldNow,
      materialDataMap: new Map([[MATERIAL_ID, MATERIAL]]),
      nameText: { "1": "a" },
    });
    startTestWorldFriendship([{ exp: 0, level: 1 }]);
    const worldMailStore = useWorldMailStore();
    const held = createHeld(row.id);
    worldMailStore.mails = [held];
    worldMailStore.mailData = {
      birthdayMailIds: new Set(),
      mailRows: new Map([row, ...otherRows].map((mail) => [mail.id, mail])),
      maxMailCount: 100,
      textMap: {},
    };
    return { getWorldNow, held, worldMailStore, worldSessionStore };
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test.each(["claim", "claim all"])("%s refuses an expired letter between clock ticks", (action) => {
    expect.hasAssertions();

    const { getWorldNow, held, worldMailStore, worldSessionStore } = setUpMailbox(MORA_ROW);
    getWorldNow.mockReturnValue(Temporal.Instant.from(held.deliveredAt).add({ hours: 24 }));
    if (action === "claim") worldMailStore.claim(held);
    else worldMailStore.claimAll();

    expect(worldSessionStore.wallet[Currency.Mora]).toBe(0);
    expect(worldMailStore.mails).toStrictEqual([]);
    expect(worldMailStore.isBagFull).toBe(false);
  });

  test("the world clock removes expired pinned letters and keeps claimed gifts", async () => {
    expect.hasAssertions();

    const worldNow = shallowRef(Temporal.Instant.fromEpochMilliseconds(0));
    const session = startTestWorldSession({ getWorldNow: () => worldNow.value, worldNow });
    const pinned = { ...createHeld(MORA_ROW.id), isPinned: true };
    const gift = { ...createHeld(2), isClaimed: true, isRead: true };
    const giftRow = { ...MORA_ROW, id: gift.id, isStar: true };
    readBirthdayMailRowsMock.mockResolvedValueOnce([]);
    readMailRowsMock.mockResolvedValueOnce(
      new Map([
        [gift.id, giftRow],
        [pinned.id, MORA_ROW],
      ]),
    );
    readMailMaxCountMock.mockResolvedValueOnce(100);
    readMailTextMock.mockResolvedValueOnce({});
    const worldMailStore = useWorldMailStore();
    worldMailStore.start({ mails: [pinned, gift] });
    session.markWorldReady();
    await flushReads();

    expect(worldMailStore.mails).toStrictEqual([pinned, gift]);

    worldNow.value = worldNow.value.add({ hours: 24 });
    await nextTick();

    expect(worldMailStore.mails).toStrictEqual([gift]);
  });

  test("claim all keeps a later delivery of the same letter eligible", () => {
    expect.hasAssertions();

    const { getWorldNow, held, worldMailStore, worldSessionStore } = setUpMailbox(MORA_ROW);
    const later = { ...held, deliveredAt: new Date(1).toISOString() };
    worldMailStore.mails = [held, later];
    getWorldNow.mockReturnValue(Temporal.Instant.from(held.deliveredAt).add({ hours: 24 }));
    worldMailStore.claimAll();

    expect(worldSessionStore.wallet[Currency.Mora]).toBe(MORA_COUNT);
    expect(worldMailStore.mails).toStrictEqual([{ ...later, isClaimed: true, isRead: true }]);
  });

  test("a claim pays the mail's items into the session's wallet and marks the mail claimed", () => {
    expect.hasAssertions();

    const { held, worldMailStore, worldSessionStore } = setUpMailbox(MORA_ROW);
    worldMailStore.claim(held);

    expect({
      isBagFull: worldMailStore.isBagFull,
      mails: worldMailStore.mails,
      mora: worldSessionStore.wallet[Currency.Mora],
    }).toStrictEqual({ isBagFull: false, mails: [{ ...held, isClaimed: true, isRead: true }], mora: MORA_COUNT });
  });

  test("a claim the bag cannot hold whole leaves the mail held and says the bag is full", () => {
    expect.hasAssertions();

    const { held, worldMailStore } = setUpMailbox(OVERFLOW_ROW);
    worldMailStore.claim(held);

    expect({ isBagFull: worldMailStore.isBagFull, mails: worldMailStore.mails }).toStrictEqual({
      isBagFull: true,
      mails: [held],
    });
  });

  test("claim all followed by delete read keeps an unopened letter with no attachments", () => {
    expect.hasAssertions();

    const letter = createHeld(2);
    const { held, worldMailStore, worldSessionStore } = setUpMailbox(MORA_ROW, {
      ...MORA_ROW,
      id: letter.id,
      items: [],
    });
    worldMailStore.mails = [held, letter];
    worldMailStore.claimAll();
    worldMailStore.deleteRead();

    expect(worldMailStore.mails).toStrictEqual([letter]);
    expect(worldMailStore.isBagFull).toBe(false);
    expect(worldSessionStore.wallet[Currency.Mora]).toBe(MORA_COUNT);
  });

  test("claim all leaves a mail the index has no row for held, without saying the bag is full", () => {
    expect.hasAssertions();

    const { held, worldMailStore } = setUpMailbox(MORA_ROW);
    const rowlessHeld = createHeld(3);
    worldMailStore.mails = [held, rowlessHeld];
    worldMailStore.claimAll();

    expect({ isBagFull: worldMailStore.isBagFull, mails: worldMailStore.mails }).toStrictEqual({
      isBagFull: false,
      mails: [{ ...held, isClaimed: true, isRead: true }, rowlessHeld],
    });
  });

  test("a mail pinned and read is held pinned and read", () => {
    expect.hasAssertions();

    const { held, worldMailStore } = setUpMailbox(MORA_ROW);
    worldMailStore.toggleMailPin(held);
    worldMailStore.markMailRead(held);

    expect(worldMailStore.mails).toStrictEqual([{ ...held, isPinned: true, isRead: true }]);
  });

  // The mailbox sorts on each mail's current pin, so deleting a pin returns the mail to its place by delivery
  test("deleting a pin returns the mail to its place by delivery", () => {
    expect.hasAssertions();

    const { worldMailStore } = setUpMailbox(MORA_ROW);
    const pinned: MailSave = { ...createHeld(1), isPinned: true };
    worldMailStore.mails = [pinned, { ...createHeld(2), deliveredAt: new Date(1).toISOString() }];

    expect(sortMails(worldMailStore.mails).map(({ id }) => id)).toStrictEqual([1, 2]);

    worldMailStore.toggleMailPin(pinned);

    expect(sortMails(worldMailStore.mails).map(({ id }) => id)).toStrictEqual([2, 1]);
  });

  test("deleting a claimed birthday letter and reloading cannot pay the reward again", async () => {
    expect.hasAssertions();

    const today = Temporal.Instant.fromEpochMilliseconds(0).toZonedDateTimeISO(GAME_TIME_ZONE);
    const birthday = { day: today.day, month: today.month };
    readBirthdayMailRowsMock.mockResolvedValue([
      { effectiveDate: today.startOfDay().toPlainDateTime(), mailId: MORA_ROW.id },
    ]);
    readMailRowsMock.mockResolvedValue(new Map([[MORA_ROW.id, MORA_ROW]]));
    readMailMaxCountMock.mockResolvedValue(100);
    readMailTextMock.mockResolvedValue({});
    const session = startTestWorldSession({ getWorldNow: () => today.toInstant() });
    startTestWorldFriendship([{ exp: 0, level: 1 }]);
    const worldMailStore = useWorldMailStore();
    worldMailStore.start({ mails: [], travelerBirthday: birthday });
    session.markWorldReady();
    await flushReads();
    worldMailStore.claimAll();
    worldMailStore.deleteGift(takeOne(worldMailStore.mails));

    expect(session.wallet[Currency.Mora]).toBe(MORA_COUNT);
    expect(worldMailStore.mails).toStrictEqual([]);

    const worldSaveStore = useWorldSaveStore();
    const saved = worldSaveStore.toSave();
    const nextSession = startTestWorldSession({ getWorldNow: () => today.add({ hours: 1 }).toInstant() });
    const reloadedWorldMailStore = useWorldMailStore();
    reloadedWorldMailStore.start({ ...saved, travelerBirthday: birthday });
    nextSession.markWorldReady();
    await flushReads();

    expect(reloadedWorldMailStore.mails).toStrictEqual([]);
  });

  test("stopping the store empties the mailbox", () => {
    expect.hasAssertions();

    const { worldMailStore } = setUpMailbox(MORA_ROW);
    worldMailStore.stop();

    expect({ mailData: worldMailStore.mailData, mails: worldMailStore.mails }).toStrictEqual({
      mailData: undefined,
      mails: [],
    });
  });

  test("opening mail retries a failed background read without losing the saved inbox", async () => {
    expect.hasAssertions();

    const held = createHeld(MORA_ROW.id);
    const session = startTestWorldSession({ getWorldNow: () => Temporal.Instant.from(held.deliveredAt) });
    const worldMailStore = useWorldMailStore();
    const worldScreenStore = useWorldScreenStore();
    const worldRecordsStore = useWorldRecordsStore();
    worldRecordsStore.start();
    vi.spyOn(console, "error").mockImplementation(noop);
    readBirthdayMailRowsMock.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce([]);
    readMailRowsMock.mockResolvedValueOnce(new Map([[held.id, MORA_ROW]]));
    readMailMaxCountMock.mockResolvedValueOnce(100);
    readMailTextMock.mockResolvedValueOnce({});
    worldMailStore.start({ mails: [held] });
    session.markWorldReady();
    await flushReads();
    worldScreenStore.screenKind = ScreenKind.Mail;
    await flushReads();

    expect(worldMailStore.mailData?.mailRows.get(held.id)).toStrictEqual(MORA_ROW);
    expect(worldMailStore.mails).toStrictEqual([held]);
  });

  test("a visit joins the background read and a late failure leaves the next screen open", async () => {
    expect.hasAssertions();

    const { birthdayMailRowsRead } = startLoadInFlight();
    const worldRecordsStore = useWorldRecordsStore();
    worldRecordsStore.start();
    const worldScreenStore = useWorldScreenStore();
    worldScreenStore.screenKind = ScreenKind.Mail;
    await flushReads();

    expect(worldRecordsStore.isWaitingForRecords).toBe(true);
    expect(readBirthdayMailRowsMock).toHaveBeenCalledTimes(1);

    worldScreenStore.screenKind = ScreenKind.Map;
    birthdayMailRowsRead.reject(new Error("offline"));
    await flushReads();

    expect(worldScreenStore.screenKind).toBe(ScreenKind.Map);
    expect(worldRecordsStore.isWaitingForRecords).toBe(false);
  });

  test("a load in flight when the session stops ends quietly, without reading the stopped session", async () => {
    expect.hasAssertions();

    const { birthdayMailRowsRead, consoleError, worldMailStore, worldSessionStore } = startLoadInFlight();
    // The Session page stops the session before the mailbox, as it unmounts
    worldSessionStore.stop();
    worldMailStore.stop();
    birthdayMailRowsRead.resolve([]);
    await flushReads();

    const { calls } = consoleError.mock;

    expect({ errors: calls, mailData: worldMailStore.mailData, mails: worldMailStore.mails }).toStrictEqual({
      errors: [],
      mailData: undefined,
      mails: [],
    });
  });

  test("a read that fails after the session stops is dropped without a log", async () => {
    expect.hasAssertions();

    const { birthdayMailRowsRead, consoleError, worldMailStore, worldSessionStore } = startLoadInFlight();
    worldSessionStore.stop();
    worldMailStore.stop();
    birthdayMailRowsRead.reject(new Error(" "));
    await flushReads();

    const { calls } = consoleError.mock;

    expect(calls).toStrictEqual([]);
  });
});
