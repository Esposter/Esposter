# Pinia

Store shape and the rules around a mutation: `storeToRefs`, store-to-store dot-access, `useMutation` keys, CRUD verbs, keyed state, and what belongs in a store at all.

| Unit | Notes |
| --- | --- |
| `apps/web/app/store/message/room/call` | the call stores, a folder of their own |
| `apps/web/app/store/message/room/roomInvite.ts`, `apps/web/app/store/message/room/roomInviteDialog.ts`, `apps/web/app/store/message/room/search.ts`, `apps/web/app/store/message/room/userToRoom.ts`, `apps/web/app/store/message/room/webhook.test.ts`, `apps/web/app/store/message/room/webhook.ts`, `apps/web/app/store/message/room/webhookDialog.test.ts`, `apps/web/app/store/message/room/webhookDialog.ts` | the room's direct files past the first chunk |
| `apps/web/app/services/message/checkIsNewerThanCopy.ts`, `apps/web/app/services/message/role`, `apps/web/app/services/message/room/constants.ts`, `apps/web/app/services/message/room/getRoomPatchEntry.ts`, `apps/web/app/services/message/room/overlay`, `apps/web/app/services/message/room/pushRooms.test.ts`, `apps/web/app/services/message/scheduledMessageJob`, `apps/web/app/services/message/threadFollow`, `apps/web/app/services/message/updateMessageCopy.ts`, `apps/web/app/services/message/userToRoom`, `apps/web/app/store/editor`, `apps/web/app/store/message/room/userToRoom.test.ts`, `apps/web/app/store/realtime`, `apps/web/app/store/richTextEditor` | the room's direct files past the first chunk; the socket connection's state; two one-file folders that fit one row |
| `apps/web/app/store/pageBuilder` | the page builder's document, history and canvas state |

Notes on a tree several units share:

- `apps/web/app/store` root files (`alert`, `bookmark`, `cache`, `clipboard`, `layout`, `navigationTrail`, `notification`, `overlay`, `pageMark`, `recentPage`, `storage`): the two plain Maps here (a timer registry and an invalidator registry) are not state, so they are not reactive
- `apps/web/app/store/resource`: blade-scoped state, torn down on unmount
- `apps/web/app/store/dungeons`: every Phaser instance is `markRaw`d at the one site it enters state
- `apps/web/app/store/post`, `app/store/user`, `app/store/survey`, `app/store/achievement`: the three dialog stores here are per-service with `""` targets
- `apps/web/app/store/dashboard`, `emailEditor`, `webpageEditor`, `clicker`: the three content stores share one load-seed shape
- `apps/web/app/store/message` top-level files: `dialog`, `emoji`, `emojiPicker`, `index`, `roomCategory`, `roomCategoryDialog`, `scheduledMessageJob`, `sentMessage`, `thread`, `threadFollow`: the message module's own stores beside `data` and `pin`, which the row above holds
- `apps/web/app/store/message/room` — `dialog.ts`, `directMessage.test.ts`, `directMessage.ts`, `emoji.test.ts`, `emoji.ts`, `emojiDialog.ts`, `index.test.ts`, `index.ts`, `invite.test.ts`, `invite.ts`, `realtime.test.ts`, `realtime.ts`, `role.test.ts`, `role.ts`, `roleDialog.ts`, `roomInvite.test.ts`: the widest keyed state in the app — every write names its room

## Rules

Enforced rather than swept, so not in the units above:

- A store read by dot outside its own source — `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedStoreSyntaxes.ts`.
- A store's own source calling a nested store's method by dot — `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedStoreCallSyntaxes.ts`.

## Exclusions

- Cursor-pagination mechanics — the `pagination` ledger's question, over the same files.
- `provide`/`inject` sites that should be stores are a `vue-components` finding, not one here; this ledger reads stores that already exist.
