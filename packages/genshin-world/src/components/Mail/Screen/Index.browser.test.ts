import type { Mail } from "#src/models/mail/Mail";
import type { MailSave } from "#src/models/mail/MailSave";

import MailScreen from "#src/components/Mail/Screen/Index.vue";
import { Currency } from "#src/models/inventory/Currency";
import { CurrencyItemIdMap } from "#src/services/inventory/constants";
import { CurrencyGameTextKeyMap } from "#src/services/inventory/CurrencyGameTextKeyMap";
import { ENGLISH_GAME_TEXT, fillGameTextValues, GameTextKey } from "genshin-text";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-vue";
import { page } from "vitest/browser";

describe("mailScreen", () => {
  const BIRTHDAY_MAIL_ID = 35;
  const BIRTHDAY_TITLE_ID = "101";
  const CONTENT_TEXT_ID = "103";
  const SENDER_TEXT_ID = "102";
  const DELIVERED_AT = new Date(0).toISOString();
  // The classes of the traced marks the Mailbox draws: the header's pin, folder, help and pointer, the list's sender
  // And star, the claim All and Claim arrows, the star on the foot and the delete mark
  const MAIL_MARK_CLASSES = [
    "mark-pin",
    "mark-folder",
    "mark-help",
    "mark-pointer",
    "mark-sender",
    "mark-star",
    "mark-claim-all",
    "mark-claim",
    "mark-trash",
  ];
  const mailRows = new Map<number, Mail>([
    [
      BIRTHDAY_MAIL_ID,
      {
        contentTextId: CONTENT_TEXT_ID,
        expireDays: 365,
        id: BIRTHDAY_MAIL_ID,
        isStar: false,
        items: [{ itemId: CurrencyItemIdMap[Currency.Mora], quantity: 5000 }],
        senderTextId: SENDER_TEXT_ID,
        titleTextId: BIRTHDAY_TITLE_ID,
      },
    ],
  ]);
  const textMap = { [BIRTHDAY_TITLE_ID]: "title", [CONTENT_TEXT_ID]: "a", [SENDER_TEXT_ID]: "sender" };
  const birthdayMailName = `${textMap[BIRTHDAY_TITLE_ID]} ${textMap[SENDER_TEXT_ID]}`;
  const props = {
    birthdayMailIds: new Set([BIRTHDAY_MAIL_ID]),
    canClaim: true,
    gameText: ENGLISH_GAME_TEXT,
    isBagFull: false,
    mailRows,
    materialDataMap: new Map(),
    maxMailCount: 100,
    names: {},
    now: Temporal.Instant.fromEpochMilliseconds(0).add({ hours: 24 }),
    textMap,
  };
  const createMail = (isClaimed: boolean): MailSave => ({
    deliveredAt: DELIVERED_AT,
    id: BIRTHDAY_MAIL_ID,
    isClaimed,
    isPinned: false,
    isRead: false,
  });
  const claimedMailProps = { ...props, mails: [createMail(true)] };
  const readMailProps = {
    ...props,
    birthdayMailIds: new Set<number>(),
    mails: [{ ...createMail(true), isRead: true }],
  };
  const unclaimedMailProps = { ...props, mails: [createMail(false)] };
  const pinnedMailProps = { ...props, mails: [{ ...createMail(false), isPinned: true }] };

  test("claims wait for the reward data while the letter stays readable", async () => {
    expect.hasAssertions();

    const { rerender } = await render(MailScreen, { props: { ...unclaimedMailProps, canClaim: false } });
    const claim = page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailClaim] });
    const claimAll = page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailClaimAll] });

    await expect.element(page.getByRole("tabpanel", { name: textMap[BIRTHDAY_TITLE_ID] })).toBeVisible();
    await expect.element(claim).toBeDisabled();
    await expect.element(claimAll).toBeDisabled();

    await rerender({ canClaim: true });

    await expect.element(claim).toBeEnabled();
    await expect.element(claimAll).toBeEnabled();
  });

  // The held mail listed by its title, and the claim pressed on the selected mail gives that held mail back
  test("should claim the selected mail when its claim is pressed", async () => {
    expect.hasAssertions();

    const onClaim = vi.fn<(held: MailSave) => void>();
    await render(MailScreen, { attrs: { onClaim }, props: unclaimedMailProps });

    await page
      .getByRole("tab", {
        name: `${birthdayMailName} ${fillGameTextValues(ENGLISH_GAME_TEXT[GameTextKey.MailExpiresInDay], 364)}`,
      })
      .click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailClaim] }).click();

    expect(onClaim).toHaveBeenCalledExactlyOnceWith(createMail(false));
  });

  // The held mail is listed under its title and sender, the list's tab name in the game's words
  test("the Mail screen lists the held mails", async () => {
    expect.hasAssertions();

    await render(MailScreen, { props: unclaimedMailProps });

    await expect.element(page.getByRole("tab", { exact: false, name: birthdayMailName })).toBeInTheDocument();
  });

  // Opening the mail shows its text, and the item it holds as a tile labelled with the item's name and count
  test("opening a mail shows its text and attachments", async () => {
    expect.hasAssertions();

    await render(MailScreen, { props: unclaimedMailProps });
    await page
      .getByRole("tab", {
        name: `${birthdayMailName} ${fillGameTextValues(ENGLISH_GAME_TEXT[GameTextKey.MailExpiresInDay], 364)}`,
      })
      .click();

    await expect.element(page.getByText(textMap[CONTENT_TEXT_ID], { exact: true })).toBeInTheDocument();
    await expect
      .element(
        page.getByRole("img", {
          name: fillGameTextValues(
            ENGLISH_GAME_TEXT[GameTextKey.ItemCount],
            ENGLISH_GAME_TEXT[CurrencyGameTextKeyMap[Currency.Mora]],
            5000,
          ),
        }),
      )
      .toBeInTheDocument();
  });

  // A claimed birthday mail sits in the Gift Mail Box, and Claim All has nothing left to claim
  test("should disable claim all once every mail is claimed", async () => {
    expect.hasAssertions();

    await render(MailScreen, { props: claimedMailProps });

    await expect
      .element(page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailClaimAll] }))
      .toBeDisabled();
  });

  // Delete Read asks first, and says so to the screen's owner only once the player confirms it. The read mail is an
  // Ordinary letter here, since a claimed birthday mail sits in the Gift Mail Box, which Delete Read keeps
  test("delete Read asks the player to confirm first", async () => {
    expect.hasAssertions();

    const onDeleteRead = vi.fn<() => void>();
    await render(MailScreen, { attrs: { onDeleteRead }, props: readMailProps });

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailDeleteRead] }).click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Confirm] }).click();

    expect(onDeleteRead).toHaveBeenCalledExactlyOnceWith();
  });

  // Cancel closes the confirm and leaves every read mail where it is
  test("cancelling the confirm keeps the read mail", async () => {
    expect.hasAssertions();

    const onDeleteRead = vi.fn<() => void>();
    await render(MailScreen, { attrs: { onDeleteRead }, props: readMailProps });

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailDeleteRead] }).click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Cancel] }).click();

    expect(onDeleteRead).not.toHaveBeenCalled();
  });

  // Delete Read is disabled while every held mail is unread or still holds an unclaimed attachment
  test("should disable delete read while no read mail can go", async () => {
    expect.hasAssertions();

    await render(MailScreen, { props: unclaimedMailProps });

    await expect
      .element(page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailDeleteRead] }))
      .toBeDisabled();
  });

  // A claimed birthday mail leaves the Mailbox and is listed under the Gift Mail Box tab
  test("should list a claimed birthday mail under the gift mail box tab", async () => {
    expect.hasAssertions();

    await render(MailScreen, { props: claimedMailProps });

    const birthdayMailTab = page.getByRole("tab", {
      name: `${birthdayMailName} ${ENGLISH_GAME_TEXT[GameTextKey.MailGiftBox]}`,
    });

    await expect.element(birthdayMailTab).not.toBeInTheDocument();

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailGiftBox] }).click();

    await expect.element(birthdayMailTab).toBeVisible();
  });

  // The date line gives the date the mail was received, which NuxtTime formats in the reader's locale
  test("an opened mail shows the date it was received", async () => {
    expect.hasAssertions();

    await render(MailScreen, { props: unclaimedMailProps });

    expect(document.querySelector("time")?.getAttribute("datetime")).toBe(DELIVERED_AT);
  });

  // The pin pressed on the selected mail gives that held mail back to the screen's owner
  test("should pin the selected mail when its pin is pressed", async () => {
    expect.hasAssertions();

    const onPin = vi.fn<(held: MailSave) => void>();
    await render(MailScreen, { attrs: { onPin }, props: unclaimedMailProps });

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailStar] }).click();

    expect(onPin).toHaveBeenCalledExactlyOnceWith(createMail(false));
  });

  // Delete on a gift mail asks first, and gives the mail back to the screen's owner only once the player confirms it
  test("confirming the warning removes the gift mail", async () => {
    expect.hasAssertions();

    const onDeleteGift = vi.fn<(held: MailSave) => void>();
    await render(MailScreen, { attrs: { onDeleteGift }, props: claimedMailProps });

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailGiftBox] }).click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailDelete] }).click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailDelete] }).click();

    expect(onDeleteGift).toHaveBeenCalledExactlyOnceWith(createMail(true));
  });

  // Cancel closes the warning and leaves the gift mail in the Gift Mail Box
  test("cancelling the warning keeps the gift mail", async () => {
    expect.hasAssertions();

    const onDeleteGift = vi.fn<(held: MailSave) => void>();
    await render(MailScreen, { attrs: { onDeleteGift }, props: claimedMailProps });

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailGiftBox] }).click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailDelete] }).click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Cancel] }).click();

    expect(onDeleteGift).not.toHaveBeenCalled();
  });

  // A warning stays with the mail it was opened on, so it closes once that mail leaves and the detail moves to another
  test("a gift mail's warning closes once its mail leaves the list", async () => {
    expect.hasAssertions();

    const otherGiftMail = { ...createMail(true), deliveredAt: new Date(1).toISOString() };
    const onDeleteGift = vi.fn<(held: MailSave) => void>();
    const { rerender } = await render(MailScreen, {
      attrs: { onDeleteGift },
      props: { ...props, mails: [{ ...createMail(true), isPinned: true }, otherGiftMail] },
    });

    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailGiftBox] }).click();
    await page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailDelete] }).click();

    await expect
      .element(page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Cancel] }))
      .toBeVisible();

    await rerender({ mails: [otherGiftMail] });

    await expect
      .element(page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.Cancel] }))
      .not.toBeInTheDocument();
    expect(onDeleteGift).not.toHaveBeenCalled();
  });

  // A pinned mail offers to delete its pin in place of pinning it again
  test("should offer to delete the pin of a pinned mail", async () => {
    expect.hasAssertions();

    await render(MailScreen, { props: pinnedMailProps });

    await expect
      .element(page.getByRole("button", { exact: true, name: ENGLISH_GAME_TEXT[GameTextKey.MailCancelStar] }))
      .toBeVisible();
  });

  // Every mark on the Mailbox is an inline vector, with no picture loaded for it
  test.each(MAIL_MARK_CLASSES)("the %s mark is a vector in the screen", async (markClass) => {
    expect.hasAssertions();

    await render(MailScreen, { props: pinnedMailProps });

    expect(document.querySelectorAll(".mail-screen img")).toHaveLength(0);
    expect(document.querySelector(`.mail-screen svg.${markClass} > path[d]`)).not.toBeNull();
  });
});
