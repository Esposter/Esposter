import type { TextChunk } from "#src/models/data/TextChunk";
import type { Mail } from "#src/models/mail/Mail";
import type { MailboxState } from "#src/models/mail/MailboxState";
import type { MailSave } from "#src/models/mail/MailSave";
import type { GenshinSave } from "#src/models/save/GenshinSave";
import type { GenshinSaveState } from "#src/models/save/GenshinSaveState";

import { ScreenKind } from "#src/models/screen/ScreenKind";
import { checkIsClaimable } from "#src/services/mail/checkIsClaimable";
import { checkIsSameHeldMail } from "#src/services/mail/checkIsSameHeldMail";
import { claimAllMails } from "#src/services/mail/claimAllMails";
import { claimMail } from "#src/services/mail/claimMail";
import { deleteGiftMail } from "#src/services/mail/deleteGiftMail";
import { deleteReadMails } from "#src/services/mail/deleteReadMails";
import { deliverBirthdayMail } from "#src/services/mail/deliverBirthdayMail";
import { readBirthdayMailRows } from "#src/services/mail/readBirthdayMailRows";
import { readMailMaxCount } from "#src/services/mail/readMailMaxCount";
import { readMailRows } from "#src/services/mail/readMailRows";
import { readMailText } from "#src/services/mail/readMailText";
import { removeExpiredMails } from "#src/services/mail/removeExpiredMails";
import { useWorldAdventureRankStore } from "#src/store/progression/adventureRank";
import { useWorldFriendshipStore } from "#src/store/progression/friendship";
import { useWorldPartyStore } from "#src/store/progression/party";
import { useWorldRecordsStore } from "#src/store/session/records";
import { useWorldSaveStore } from "#src/store/session/save";
import { useWorldSessionStore } from "#src/store/session/session";
import { useWorldTablesStore } from "#src/store/session/tables";
import { defineStore } from "pinia";
import { ref, shallowRef, watch } from "vue";

// The mailbox's rows and texts, read once the world is ready, with the Traveler's birthday mail delivered and the
// Expired mails removed as the clock stands then. A claim takes a mail's items into the bag and wallet once, and its
// Companionship EXP to the deployed team, and a claim the bag cannot take whole leaves the mail held and says so. A
// Claim made before the Friendship levels load is refused. The session starts it after the session store, and stops it
// As it unmounts
export const useWorldMailStore = defineStore("world/mail", () => {
  const worldSaveStore = useWorldSaveStore();
  const { register } = worldSaveStore;
  const worldSessionStore = useWorldSessionStore();
  const worldTablesStore = useWorldTablesStore();
  const worldAdventureRankStore = useWorldAdventureRankStore();
  const worldFriendshipStore = useWorldFriendshipStore();
  const worldPartyStore = useWorldPartyStore();
  const worldRecordsStore = useWorldRecordsStore();
  const { registerScreenRead } = worldRecordsStore;
  const { getWorldNow, setInventory, setWallet } = worldSessionStore;
  const mails = shallowRef<MailSave[]>([]);
  const lastBirthdayMailYear = ref<number>();
  const mailData = shallowRef<{
    birthdayMailIds: ReadonlySet<number>;
    mailRows: ReadonlyMap<number, Mail>;
    maxMailCount: number;
    textMap: TextChunk;
  }>();
  const isBagFull = ref(false);
  let stopExpiry: (() => void) | undefined;
  const expireMails = (now: Temporal.Instant) => {
    if (!mailData.value || mails.value.length === 0) return;
    const { birthdayMailIds, mailRows } = mailData.value;
    const held = removeExpiredMails(mails.value, mailRows, birthdayMailIds, now);
    if (held.length !== mails.value.length) mails.value = held;
  };

  const start = ({
    lastBirthdayMailYear: savedYear,
    mails: savedMails,
    travelerBirthday,
  }: Pick<GenshinSaveState, "lastBirthdayMailYear" | "mails" | "travelerBirthday">) => {
    mails.value = savedMails;
    lastBirthdayMailYear.value = savedYear;
    const loadMail = registerScreenRead(
      ScreenKind.Mail,
      async () => {
        const { gameDataBaseUrl, language } = worldTablesStore;
        const birthdayMailRows = await readBirthdayMailRows(gameDataBaseUrl);
        const birthdayMailIds = new Set(birthdayMailRows.map(({ mailId }) => mailId));
        const mailIds = new Set([...savedMails.map(({ id }) => id), ...birthdayMailIds]);
        const [mailRows, maxMailCount, textMap] = await Promise.all([
          readMailRows(gameDataBaseUrl, [...mailIds]),
          readMailMaxCount(gameDataBaseUrl),
          readMailText(gameDataBaseUrl, language),
        ]);
        return { birthdayMailIds, birthdayMailRows, mailRows, maxMailCount, textMap };
      },
      ({ birthdayMailIds, birthdayMailRows, mailRows, maxMailCount, textMap }) => {
        const now = getWorldNow();
        const held = removeExpiredMails(savedMails, mailRows, birthdayMailIds, now);
        const mailbox = deliverBirthdayMail(
          { lastBirthdayMailYear: savedYear, mails: held },
          travelerBirthday,
          birthdayMailRows,
          now,
        );
        lastBirthdayMailYear.value = mailbox.lastBirthdayMailYear;
        mails.value = mailbox.mails;
        mailData.value = { birthdayMailIds, mailRows, maxMailCount, textMap };
        if (mails.value.length > 0) stopExpiry = watch(() => worldSessionStore.worldNow, expireMails);
      },
    );
    worldSessionStore.onWorldReady(loadMail);
  };
  const stop = () => {
    stopExpiry?.();
    stopExpiry = undefined;
    lastBirthdayMailYear.value = undefined;
    mails.value = [];
    mailData.value = undefined;
    isBagFull.value = false;
  };
  // The mails held, as the save holds them
  const toSave = (): Pick<GenshinSave, "lastBirthdayMailYear" | "mails"> => ({
    ...(lastBirthdayMailYear.value !== undefined && { lastBirthdayMailYear: lastBirthdayMailYear.value }),
    mails: mails.value,
  });
  const applyMailboxState = (nextState: MailboxState) => {
    worldPartyStore.characters = nextState.characters;
    setInventory(nextState.inventory);
    setWallet(nextState.wallet);
    mails.value = nextState.mails;
    if (nextState.gainedAdventureExp > 0) worldAdventureRankStore.gainWorldAdventureExp(nextState.gainedAdventureExp);
  };
  const getMailboxState = (): MailboxState => ({
    characters: worldPartyStore.characters,
    gainedAdventureExp: 0,
    inventory: worldSessionStore.inventory,
    mails: mails.value,
    wallet: worldSessionStore.wallet,
  });
  // The display clock ticks once a minute. A claim between ticks needs the current server time.
  const claim = (held: MailSave) => {
    const mailRow = mailData.value?.mailRows.get(held.id);
    const friendshipLevels = worldFriendshipStore.friendshipLevels;
    if (!mailRow || !friendshipLevels) return;
    expireMails(getWorldNow());
    const nextState = claimMail(
      getMailboxState(),
      held,
      mailRow,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.itemRooms,
      worldPartyStore.party,
      friendshipLevels,
    );
    if (!nextState) {
      isBagFull.value = mails.value.some((mail) => checkIsSameHeldMail(mail, held) && checkIsClaimable(mail, mailRow));
      return;
    }
    isBagFull.value = false;
    applyMailboxState(nextState);
  };
  const claimAll = () => {
    const mailRows = mailData.value?.mailRows;
    const friendshipLevels = worldFriendshipStore.friendshipLevels;
    if (!mailRows || !friendshipLevels) return;
    expireMails(getWorldNow());
    const nextState = claimAllMails(
      getMailboxState(),
      mailRows,
      worldTablesStore.nameText,
      worldTablesStore.materialDataMap,
      worldTablesStore.itemRooms,
      worldPartyStore.party,
      friendshipLevels,
    );
    isBagFull.value = nextState.mails.some((mail) => {
      const row = mailRows.get(mail.id);
      return row && checkIsClaimable(mail, row);
    });
    applyMailboxState(nextState);
  };
  const deleteGift = (held: MailSave) => {
    if (!mailData.value) return;
    const { birthdayMailIds, mailRows } = mailData.value;
    mails.value = deleteGiftMail(mails.value, mailRows, birthdayMailIds, held);
  };
  const deleteRead = () => {
    if (!mailData.value) return;
    const { birthdayMailIds, mailRows } = mailData.value;
    mails.value = deleteReadMails(mails.value, mailRows, birthdayMailIds);
  };
  const markMailRead = (held: MailSave) => {
    mails.value = mails.value.map((mail) =>
      checkIsSameHeldMail(mail, held) && !mail.isRead ? { ...mail, isRead: true } : mail,
    );
  };
  const toggleMailPin = (held: MailSave) => {
    mails.value = mails.value.map((mail) =>
      checkIsSameHeldMail(mail, held) ? { ...mail, isPinned: !mail.isPinned } : mail,
    );
  };

  register(toSave);
  return {
    claim,
    claimAll,
    deleteGift,
    deleteRead,
    isBagFull,
    mailData,
    mails,
    markMailRead,
    start,
    stop,
    toggleMailPin,
  };
});
