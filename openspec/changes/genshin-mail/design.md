# Mail

Mail is a list of letters the save holds, each read from the game's mail table and claimed once for its attached items. The Traveler's birthday mail and the screen are built provisionally from the wiki; the other delivery rules and the screen's traced layout wait on the export and the parity loop.

## How it works

```mermaid
flowchart TD
  TABLE["Mail table, joined to its reward"] --> SAVE["The save holds the mails a player has"]
  BIRTHDAY["Birthday login with room for a letter"] --> YEAR{"Delivered this game year?"}
  YEAR -->|"no"| DELIVER["Store the letter and delivery year together"]
  DELIVER --> SAVE
  YEAR -->|"yes"| SAVE
  SAVE --> LIST["The Mail screen lists them"]
  LIST --> OPEN["Opening a mail shows its text and attachments"]
  OPEN --> CLAIM{"Attachments claimed?"}
  CLAIM -->|"not yet"| GRANT["Items to the bag and wallet, once"]
  CLAIM -->|"already"| KEEP["Kept as read"]
  SAVE --> EXPIRE["At load, on clock ticks and before claims, remove expired letters outside the Gift Mail Box"]
```

## Data

The game's mail is in the excel tables of the dump: `MailExcelConfigData` holds 323 mails, of which 226 are ordinary letters with no `type`, the rest activity and tower mails. Each mail names its title, sender and content by text hash, its `expireDays`, and optionally a `rewardId` that `readRewardMap` joins to its items, and `isStar` marks seven of them. Two of its keys are still unnamed in the dump, and the builder reads only the named ones until they are identified.

`BirthdayMailExcelConfigData` holds three rows, each a `mailId` with its `rewardId` and an `effectiveDate`. It is not one birthday mail per character: the dump names no character on those rows, so the per-character birthday mail is not read from this table.

## Decisions

- **Claims use the current server time.** The world clock clears expired letters on its minute tick. Claim and Claim All also check the time of the action so a letter that expires between ticks cannot pay. Each delivery has its own deadline. Pinned letters expire, claimed gifts stay, and letters without a known expiry stay in the save.

- **Birthday delivery survives deletion.** The mailbox saves `lastBirthdayMailYear` independently of the letters it holds. A birthday letter already present in a save without that field supplies the year when the mailbox opens on that birthday. An earlier deletion with no surviving record cannot be inferred. At the save's storage limit, a new delivery waits for another login that birthday with space available. The [save merge](../../specs/genshin/save-data/design.md) keeps the year with its birthday.

- **The save holds the mails a player has, as a required list, with each mail held once per delivery.** A mail delivered again on a later birthday is a second held mail beside the copy claimed on an earlier one, so the Gift Mail Box keeps each year's letter. A save without the list is refused, with no default, as the quick swap's slots were, and the backfill for existing saves is the main session's.
- **A mail's text is its game text, not a translated string.** The title, sender and content are referenced by text id through `genshin-text`, so the main session writes them and no string is typed here.
- **Only the Traveler's birthday mail is delivered, until the rules are read.** Every other mail waits on the export, so the mailbox holds no mail the rules have not yet placed. The birthday mail is the one the wiki states.
- **Claiming gives the items once.** Until [Friendship levels](../../specs/genshin/companionship/design.md) load, the mailbox keeps letters readable and disables Claim and Claim All. When the level read succeeds the controls update in place. Individual claims, Claim All and the bag-full message use `checkIsClaimable`. A letter with no attachments keeps its read state during Claim All, so Delete Read preserves it until the player reads it. A claimed mail stays in the list as read, so a reload cannot grant its items twice. Its items take the route every reward shares (`grantRewardItems`): the currencies into the wallet, the rest into the bag, and its Adventure EXP to the Adventure Rank, which the mailbox store pays once the claim lands. A mail's Companionship EXP goes to the deployed team, as a commission claim's does (`genshin-commissions` design: each caller routes its own through `gainDeployedCompanionshipExp`). The claim takes the party and the Friendship levels, and a claim made before the levels load is refused, since the EXP has no top to stop at without them. The alternative, refusing a mail that carries the EXP, would strand its other items behind it.
- **The dump's birthday letters are the Traveler's, not a character's.** Seven untyped rows name a birthday, all "Best Wishes on Your Birthday" from the Mailing System and addressed to the Traveler; three are dated by `BirthdayMailExcelConfigData`, which keys them by mail id. No mail is dated to a character's birthday, though `FetterInfoExcelConfigData` dates all 120 characters. So delivery on a held character's birthday has no letter to deliver: it waits on a source for that letter, and until then no mail is delivered on a character's birthday.
- **The save's mail list is backfilled with an empty list, and the Traveler's birthday is optional.** `mails` is required, so a save written before it is refused until the backfill sets it to `[]`; the main session adds that to its one backfill script and runs it on dev, and prod waits on the user. `travelerBirthday` is optional, since the profile sets it once and an unset birthday is a real state, so existing saves need no backfill.
- **The Traveler's birthday mail is delivered provisionally, on the birthday in the game's time zone.** The wiki says the mail arrives on the player's birthday, only that day, in the server's time (UTC+8, past midnight). The mail due is the latest row of `BirthdayMailExcelConfigData` taking effect by that birthday, and it is delivered once a birthday. The table holds three rows, so later birthdays repeat the last one, which is provisional until the export confirms it. Without a birthday set, nothing is delivered.
- **A mail expires `expireDays` after its delivery and is deleted then, except a mail in the Gift Mail Box.** The mail table's `isStar` flags seven rows: the three birthday rows and four more whose titles the local dump does not carry, since the mail text is in the PC export. So the box keeps a claimed mail the table flags as well as a claimed birthday mail, and an unclaimed flagged mail still expires. The wiki's Mail page (https://genshin-impact.fandom.com/wiki/Mail) says the Gift Mail Box holds birthday mail once its rewards are collected, and that mail in the box is not quick-deleted and does not expire over time. The flag marks the box's mail and not the player's pin: a flagged mail is neither sorted first nor kept from Delete Read, and the pin is the player's `isPinned`. Claim and claim-all refuse a mail the bag cannot take whole, so a claim gives its items once or not at all.
- **The mail data is one index, `mail/mail`, read one mail at a time.** The builder publishes each mail under its id and the birthday rows under `birthdayMails`, in the game's own effective-date text, so the world reads a held mail by its id and never fetches the whole table. The world converts the effective date with its own game time zone, so the scripts carry none.

- **The Mail screen is drawn on its own frame, not the list screen's.** The list screen's band, header and detail columns sit at the other screens' pixels, so the Mail screen composes its own `GameScreen`: the Mailbox and Gift Mail Box tabs, the Mail Items count and the close mark across the header, the mails down the left, the selected mail's text, date and attachments on the right, and Claim All, Delete Read, the star and Claim along the foot. Each place is measured from the English PC client's Mailbox frame (`yt-sMwxCMoLYzM` at 31 seconds, the 2024 build) at its own pixels, and its words are `GameTextKey` members. Its score against that frame is the `mail-screen` row of `scripts/src/services/genshinParity/shared/ParityReferenceMap.snapshot.md`; the unselected rows' glass is fitted to the frame's own rows, and their sender and time left are set in a dimmer grey. The backdrop plate already holds the frame's band, so the band's own tint is a cost the score counts; the screen keeps it for the live world. The foot's three cream pills carry a dark disc at their left, a plain shape `GameButton` draws for a pill marked `pill-disc` (`packages/genshin-interface/src/components/GameButton/Index.vue`), and the star its cream disc, a plain shape drawn in `packages/genshin-world/src/components/Mail/Screen/Index.vue`, with the icons in them left bare; the header's words are set at 25 units and the foot's at 28 with 0.8 units of letter-space, both measured off the reference's pixels. The list's selection arrow and the icons stay bare as the game's art.
- **Delete Read removes every read mail with nothing left to claim, and keeps pinned mail and the Gift Mail Box.** The wiki's Mail page (https://genshin-impact.fandom.com/wiki/Mail) says "all read Mail can be deleted by selecting 'Delete Read.'", and the dump's Delete Read confirm (`UI_MAIL_DELETE_ALL_DESC`) says any mail "with unclaimed attachments will not be deleted". The wiki's Pinned Mail section says pinned mail "cannot be deleted quickly", so the mail the player pins stays too. A mail with no row is kept, since its contents are unread. Delete Read asks first, through a confirm that shows the dump's `UI_MAIL_DELETE_ALL_DESC` ("Are you sure you want to delete all read mail?" and the note that mail with unclaimed attachments is not deleted), with Cancel and Confirm. The dump writes the confirm's line break as a literal backslash and an n, as it does in 8,954 English texts. The writer turns that into a real line break and drops the `<size=22>` tag in every chunk (`getPlainGameText`, under `getInterfaceGameText` and `buildTextChunks`), so the confirm is one paragraph that shows the break. The note's smaller type goes with the tag; a screen that wants it back needs the tag kept, which the writer does not do.
- **The mail's title, sender and body are published per language as `mailText/<language>`, read as achievements' text is.** The builder writes every mail's text ids, so the screen reads them in the reader's language and English stands in where a language lacks one.
- **The mailbox loads as the world starts, so the birthday mail is due on login that day.** Expired mail is removed and the birthday mail delivered at load, before the Mail screen can open; the screen shows once the mailbox has loaded. A load the world leaves before its reads land is dropped without a log, since there is no world left for it to deliver to.
- **A held mail whose row is gone is left off the list and kept in the save.** The mailbox reads the rows of the held mails the table names, through `readGameDataIndex`, so a mail with no entry in the index has no row: the load does not fail on it, the Mail screen lists only the mails with a row, and the save keeps the mail, since its expiry cannot be read and `removeExpiredMails` keeps a mail with no row.
- **A mail in the Gift Mail Box is labelled as kept there, in place of its expiry.** The box keeps it past its expiry and out of Delete Read, so that label is the only difference the status draws. The Mailbox tab lists the mails outside the box and the Gift Mail Box tab those inside it.
- **Delete on a Gift Mail Box mail asks first, with the game's own warning, and removes that one mail.** The wiki's Mail page (https://genshin-impact.fandom.com/wiki/Mail) says box mail is not quick-deleted, and the dump holds the warning: `UI_MAIL_FAVORITES_WARNING_TITLE` ("Delete Gift Mail"), `UI_MAIL_FAVORITES_WARNING_DESC` (unrecoverable, then "Delete this mail?"), and `UI_MAIL_DELETE_BUTTON` for the trigger and the warning's confirm. The trigger hides while the warning is open, so the two Delete buttons never show together, and choosing another mail or tab closes the warning. The warning and the list's Delete Read ask share one dialog component, `packages/genshin-interface/src/components/ConfirmDialog/Index.vue`, which takes `isInline` for the warning's placement in the detail rather than over the screen. `deleteGiftMail` removes only a mail `checkIsGiftBoxed` places in the box; a mail with no row is kept, as Delete Read keeps it.
- **A pin is the player's, saved as a required `isPinned` on every held mail, and it lists the mail first.** The wiki's Mail page (https://genshin-impact.fandom.com/wiki/Mail) has a Pinned Mail section: pinned mail "will be placed at the top of the mail list", "cannot be deleted quickly", and "can still expire". So the player pins it, Delete Read keeps it, and expiry deletes it. The save key is required, and its backfill was dry-run on dev and prod and changed no save, since every stored save already parses against the current schema, so no backfill is owed. The button's labels are the dump's `UI_MAIL_STAR` ("Pin") and `UI_MAIL_CANCEL_STAR` ("Delete Pin"). A merge keeps a pin or a read from either copy, and a claim is the account's alone.
- **The save writes the Traveler's birthday only once it is set.** A save with no birthday has no `travelerBirthday` key, so a reload of an unset birthday is the same save it was.
- **The profile sets the birthday once.** The Paimon card's Set Birthday button opens the dialog that sets it, as the [Paimon menu change](../genshin-menu-paimon/design.md) describes. The save holds the date from then on, and the delivery reads it.

- **The mail's detail shows the date it was received, through `NuxtTime`.** The game's line `MAIL_DETAIL_DATE` reads "Time/Date: {0}"; the screen splits it at the `{0}` and renders the date between the two parts as a `NuxtTime` in the 24-hour form the frame shows (two-digit day, month, hour and minute, `hour-cycle` `h23`). The order of the date's parts follows the reader's locale, since an option set cannot write the frame's year-first form in every locale; the parity page's `NuxtTime` stub formats the text the same way from the attributes it is given.

## Open questions

- **The attachments show one item where the reference shows two.** The cause is that the table holds none of the 2024 mails the reference draws.

## Key files

| File                                                                   | Role                                                                                                            |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/screen/ScreenKindBehaviourMap.ts` | Gives the Mail screen its behaviour; the screen's contents replace its placeholder                              |
| `packages/genshin-world/src/services/save/constants.ts`                | Bounds the mail list at its longest, so the save's ceiling counts it                                            |
| `packages/genshin-world/src/models/save/GenshinSave.ts`                | Holds the mail list beside the other collections the save keeps                                                 |
| `scripts/src/services/genshinAssets/rewards/readRewardMap.ts`          | Joins a mail's `rewardId` to its reward's items                                                                 |
| `packages/genshin-world/src/components/World/Session/Index.vue`        | Loads the mailbox as the world starts, and gives the Mail screen its slot                                       |
| `packages/genshin-interface/src/components/ConfirmDialog/Index.vue`    | The confirm a delete asks first: over the screen for Delete Read, inline in the detail for the gift warning     |
| `packages/genshin-world/src/models/data/GameDataset.ts`                | Names the `mail` and `mailText` datasets the builder publishes                                                  |
| `packages/genshin-text/src/models/GameTextKey.ts`                      | The mail screen's words, by the game's own keys                                                                 |
| `packages/genshin-world/src/models/save/GenshinSaveState.ts`           | Carries the mails and the Traveler's birthday beside the other saved state                                      |
| `packages/genshin-world/src/services/save/toComposableGenshinSave.ts`  | Writes the composables' saved values; the Traveler's birthday and the mails come through their stores' `toSave` |
| `packages/genshin-world/src/services/save/readGenshinSave.ts`          | Reads the mails and the Traveler's birthday back                                                                |

The new files sit in a tree:

```text
scripts/src/services/genshinAssets/mail/toMails.ts            ← the mail rows, skipping one with a key it cannot name or a missing reward, and counting both
scripts/src/models/genshinAssets/mail/ExcelMailRow.ts         ← the mail table's named keys
packages/genshin-world/src/models/mail/Mail.ts                ← a mail's text ids, expiry and items
packages/genshin-world/src/models/mail/MailSave.ts            ← a mail as the save holds it: when delivered, claimed, read
packages/genshin-world/src/models/save/TravelerBirthdaySave.ts ← the Traveler's birthday the profile sets once
packages/genshin-world/src/services/mail/constants.ts         ← the mailbox's capacity, and the hours in a day a mail's expiry counts in
packages/genshin-world/src/models/mail/MailboxState.ts        ← the bag, the wallet and the held mails a claim changes together
packages/genshin-world/src/services/mail/claimMail.ts        ← one held mail's items into the bag and wallet, once
packages/genshin-world/src/services/mail/claimAllMails.ts    ← every held mail claimed in order, the ones the bag cannot take left unclaimed
packages/genshin-world/src/services/mail/deleteReadMails.ts  ← the held mails without the read ones that have nothing left to claim, and the pinned ones
packages/genshin-world/src/services/mail/checkIsGiftBoxed.ts      ← whether a held mail is in the Gift Mail Box: a claimed birthday mail, or one the mail table flags
packages/genshin-world/src/services/mail/checkIsSameHeldMail.ts   ← whether a held mail is the delivery another names: its id and the instant it was delivered
packages/genshin-world/src/services/mail/removeExpiredMails.ts ← the mailbox without the mails past their expiry
packages/genshin-world/src/services/mail/deliverBirthdayMail.ts ← the Traveler's birthday mail added when due
scripts/src/services/genshinAssets/mail/buildMailPublication.ts ← the mail table as one entry per mail, and the birthday rows
scripts/src/services/genshinAssets/commands/mailCommand.ts ← the `genshin:assets mail` publish, with its dry run
scripts/src/models/genshinAssets/mail/ExcelBirthdayMailRow.ts ← the birthday mail table's named keys
packages/genshin-world/src/models/mail/MailData.ts     ← the mail's and the birthday rows' schemas, read from the game data
packages/genshin-world/src/models/mail/BirthdayMailRow.ts ← a row of the birthday mail table, its type inferred from the schema
packages/genshin-world/src/store/economy/mail.ts ← the mailbox read as the world starts, the birthday due, the claims applied
packages/genshin-world/src/services/mail/readMailText.ts ← one language's mail text, read by its key
packages/genshin-world/src/services/mail/readMailRows.ts ← the held mails' rows by id, the ones the mail table no longer names left out
packages/genshin-world/src/services/mail/getMailExpiresAt.ts ← the instant a mail expires, which getMailExpiry and removeExpiredMails both read
packages/genshin-world/src/services/mail/getMailExpiry.ts ← a mail's time left in its largest unit
packages/genshin-world/src/services/mail/MailExpiryUnitGameTextKeyMap.ts ← each expiry unit's line
packages/genshin-world/src/services/mail/sortMails.ts  ← the held mails, pinned first then newest first
packages/genshin-world/src/models/mail/MailExpiry.ts   ← a mail's time left, as a count of its unit
packages/genshin-world/src/models/mail/MailExpiryUnit.ts ← the unit a time left is shown in
packages/genshin-world/src/components/Mail/Screen/Index.vue ← the Mail screen: the list, the detail and the claims
packages/genshin-interface/src/components/ConfirmDialog/Index.vue ← the confirm a delete asks first, shared by the list and the detail, and by the expedition's recall
```

- The dump's two unnamed mail keys are not guessed at; the builder skips them, and a mail with a key it cannot name is not delivered.
- A mail's expiry is `expireDays` from its delivery, which the delivery rules set; a mail never delivered does not expire.
