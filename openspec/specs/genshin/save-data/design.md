# Save data

A signed-in player's Genshin save is one object, `{userId}/save.json` in the `genshin-assets` bucket (`prod-r2-esposter-genshin-assets` in production, `dev-r2-esposter-genshin-assets` in development) `apps/web/server/services/genshin/startGenshin.ts`, and it holds the session that owns it beside the save itself. Starting the game takes the lease `apps/web/server/services/genshin/startGenshinSession.ts`: the start names the page's new session id, which replaces the one the object held, and returns the save the player resumes. A write from a session that is no longer current is refused `apps/web/server/services/genshin/checkIsGenshinSessionCurrent.ts`, and the server never merges it. Signed out, the same save is kept in the browser under the same schema `apps/web/app/services/genshin/readGuestSave.ts`.

## What is saved and what is not

A system the world holds is saved only when its slice is in the save's schema (`packages/genshin-world/src/models/save/GenshinSave.ts`). Anything else is held in memory for the session, and a reload starts it fresh. The save holds:

- the wallet: the currencies, the instant Original Resin last changed, and the Primogem refill count and day `packages/genshin-world/src/models/inventory/WalletSave.ts`;
- the Frostbearing Tree's offering: the items held toward its next level and the level it has reached `packages/genshin-world/src/models/save/GenshinSave.ts` ([offering systems](../offering-systems/design.md));
- the bag: each entry by its item id, with its bag id, its count, a weapon's level or an artifact as rolled (whose item id must be the entry's own, so a save that splits them is refused), and the id the next entry takes `packages/genshin-world/src/models/inventory/InventorySave.ts`;
- the characters the player holds, each by its id with its level, ascension, constellations, stella fortuna count, talent levels, weapon, artifacts and copy count `packages/genshin-world/src/models/character/CharacterSave.ts` ([character attributes](../character-attributes/design.md));
- the carried quests' progress, by quest id, and the unlocked landmarks, by id `packages/genshin-world/src/models/quest/QuestProgressSave.ts` `packages/genshin-world/src/models/map/UnlockedLandmarkSave.ts`;
- the chests opened, by chest id `packages/genshin-world/src/models/save/GenshinSave.ts` ([chests](../chests/design.md));
- each achievement's count and the moment it finished, by achievement id `packages/genshin-world/src/models/achievement/AchievementProgressSave.ts`;
- the bench's recipes learned from instructions, and each recipe's crafted count, by recipe id ([crafting](../crafting/design.md));
- active and unclaimed expeditions with their character, destination, hours and departure instant `packages/genshin-world/src/models/expedition/expeditionsSaveSchema.ts` ([expeditions](../expeditions/design.md));
- the forge's learned recipes, paid orders and points spent that game day `packages/genshin-world/src/models/forging/ForgingSave.ts` ([forging](../forging/design.md));
- each kind of wish's counters `packages/genshin-world/src/models/wish/WishPityMapSave.ts`, and the wish history: each draw's banner kind, item and moment, kept for the window `WISH_HISTORY_WINDOW` sets (in `packages/genshin-world/src/services/wish/constants.ts`, applied by `packages/genshin-world/src/services/wish/appendWishHistory.ts`) ([wish](../wish/design.md));
- the day's commissions `packages/genshin-world/src/models/save/GenshinSave.ts`: the four dealt, the moment they were dealt and the ones claimed ([commissions](../commissions/design.md));
- each region's Statues of The Seven progress `packages/genshin-world/src/models/save/GenshinSave.ts` (the Oculi held toward its next level and the level reached), by region id, and the Oculi found, by id ([statues of the seven](../statues-of-the-seven/design.md));
- the Seelies settled and the puzzles solved, by id `packages/genshin-world/src/models/save/GenshinSave.ts` ([puzzles](../puzzles/README.md));
- each defeated enemy's respawn instant `packages/genshin-world/src/models/save/GenshinSave.ts` in a camp with no boss, by its spawn key, as an ISO instant on the server's clock ([enemies](../enemies/design.md));
- the boss defeats, each with its moment of defeat, the Trounce Blossoms with their claims, and the last teleport into each area, which hold a boss down until its blossom is claimed or a teleport lands outside its area after the defeat `packages/genshin-world/src/models/save/GenshinSave.ts` ([enemies](../enemies/design.md));
- the archive: the entries each section has opened, and each Living Being's defeat count, by id `packages/genshin-world/src/models/archive/ArchiveSave.ts` ([archive](../archive/design.md));
- the camps cleared, each once by its id, with the point it stands at `packages/genshin-world/src/models/save/GenshinSave.ts` ([exploration progress](../exploration-progress/design.md));
- the tips the world has shown, each once by its id, and the tips it has triggered and not yet shown, in the order they are to be shown `packages/genshin-world/src/models/tip/TipSave.ts` ([archive](../archive/design.md), its tutorials);
- the party `packages/genshin-world/src/models/save/GenshinSave.ts`: the teams set up in Party Setup, each with its name and its members by character id, and the team deployed ([party](../party/design.md));
- Adventure EXP `packages/genshin-world/src/models/adventureRank/AdventureExpSave.ts`, Mondstadt's Reputation `packages/genshin-world/src/models/reputation/ReputationProgressSave.ts` (its level and EXP), the bounty taken `packages/genshin-world/src/models/reputation/ReputationBountyHuntSave.ts` (optional, absent while none is taken), the week's bounty and request claims (`[]` while none is held, and a stored save without them is backfilled to `[]`, as commit `b12edd436b` gives the rule) and each character's Companionship EXP `packages/genshin-world/src/models/friendship/CompanionshipExpSave.ts`, by character id;
- the ranks whose Katheryne reward is claimed, from rank 2, as a list (`adventureRankRewardsClaimed` `packages/genshin-world/src/models/save/GenshinSave.ts`) ([adventure rank](../adventure-rank/design.md));
- the World Level adjustment `packages/genshin-world/src/models/adventureRank/WorldLevelAdjustmentSave.ts`: whether the player has lowered the World Level, and the ISO instant it last changed, left out until it has ([adventure rank](../adventure-rank/design.md)).
- the mining outcrops mined since the last reset `packages/genshin-world/src/models/save/GenshinSave.ts`, each by its place's id with the instant it was mined, absent while none is mined, so a reload keeps them gone until their respawn ([mining outcrops](../mining-outcrops/design.md));
- the fish caught from each stock that are not yet back `packages/genshin-world/src/models/save/GenshinSave.ts`, by the stock's key (its pool's id and its stock type, joined with `ID_SEPARATOR`), each as an ISO instant, absent while no fish is caught, so a reload keeps the caught fish gone until they return ([fishing](../fishing/design.md));
- the name the player chose for the Traveler `packages/genshin-world/src/models/save/GenshinSave.ts`, empty while none is chosen, which the [HUD](../hud/design.md)'s party shows in place of the game's own.

Some values are derived on load and never saved: a character's Friendship Level is read from its Companionship EXP `packages/genshin-world/src/models/friendship/CompanionshipExpSave.ts`, and a namecard is held by its character's level or its category's completion, so no save keeps it. The one the player equips is the save's, as `namecardItemId` `packages/genshin-world/src/models/save/GenshinSave.ts`, since the choice is what the player did.

## How a save is leased and written

A start is one read and one write `apps/web/server/services/genshin/startGenshin.ts`. The object's ETag and its envelope come from one download, and the start writes the page's session under that ETag, or creates the object when none exists. The replaced session is announced to the user's own sockets through their User object, as the start's own answer says which session it replaced. The page generates its session id once and sends it with every attempt of its start, so an attempt whose write landed and whose response was lost is answered again rather than replaced.

```mermaid
flowchart TD
  S["genshin.startGenshin, with the page's session id"] --> R["one GET: the object's ETag and its envelope, from one download"]
  R --> P{"an object, and does it parse?"}
  P -->|"an object that does not parse"| X0["INTERNAL_SERVER_ERROR, logged: the object is left as it is"]
  P -->|"no object, or it parses"| Q{"is the object already under this page's session?"}
  Q -->|"yes: an earlier attempt's write landed"| A["the start that write took, answered again with the object's ETag, and no write"]
  Q -->|"no"| L["the lease: the page's session replaces the object's, which the envelope keeps as replaced"]
  L --> W{"one conditional put under the read ETag, or create-only when there is no object"}
  W -->|"precondition failed"| X["CONFLICT: a concurrent start wrote first, and the page retries the start with backoff"]
  W -->|"written"| O["the save, the session id, the replaced session id, the new ETag and the server's now"]
  O --> E{"did it replace a session?"}
  E -->|"yes"| N["the user's User object replaceSession, to each of their sockets"]
```

The envelope keeps the session a start replaced until the page's first save rewrites it `apps/web/server/models/genshin/GenshinSaveEnvelope.ts`, and a player is new when no session was replaced. A page's save is only sent once its start has answered, so no save can rewrite the envelope before a retry of that start.

A save is one write under the ETag its session's last start or save returned `apps/web/server/services/genshin/saveGenshin.ts`. That ETag was minted by a write of this session, so an object still carrying it is unchanged since, and its lease is still this session's, which needs no read and no parse. Only a refused write is read, once.

```mermaid
flowchart TD
  V["genshin.saveGenshin: the session id and the ETag its last acknowledgement returned"] --> W1{"one conditional put under that ETag"}
  W1 -->|"written"| N["the new ETag and the server's now"]
  W1 -->|"precondition failed"| R2["one GET: the object's ETag and its envelope"]
  R2 --> C{"is there an object, and is its session id this one?"}
  C -->|"no object, or another session's envelope"| E["CONFLICT: the game was started in another session"]
  C -->|"yes: this session's own earlier write landed"| W3{"one conditional put under the fresh ETag"}
  W3 -->|"precondition failed"| E
  W3 -->|"written"| N
```

The server reads the lease from the object and never from the page's copy. A session's own earlier write that landed before a lost response, or before a retry, is written over under the fresh ETag, so a retry does not look like a replacement. Any other session's envelope is a replacement, and a write refused again is a CONFLICT too, since an object that changed under the lease means the lease was lost. Both are the one replacement error (`getGenshinSessionReplacedError` `apps/web/server/services/genshin/getGenshinSessionReplacedError.ts`), and the page reads any CONFLICT on a save as its session replaced.

An object that no longer parses is never overwritten `apps/web/server/services/genshin/readGenshinSaveState.ts`. The start and the save answer a logged error and leave the object as it is, because the save is the player's only copy and a fresh game written over it would be the loss. Only an object that is absent begins a new player's save. A save written before a slice was added is not read with a default for that slice: the schema describes the latest shape only, and the stored object is brought to it by a backfill (the backfills skill).

The reads and writes go through the shared blob-state services `apps/web/server/services/blobState/readBlobState.ts` `apps/web/server/services/blobState/writeBlobState.ts`, which the Clicker and Dungeons saves use as well:

```mermaid
flowchart LR
  RB["readBlobState: the ETag and the JSON, read together"] -->|"the caller keeps the ETag"| WB["writeBlobState: put onlyIf the ETag matches, or create-only when none"]
  WB -->|"written"| NE["the new ETag, which the caller keeps for its next write"]
  WB -->|"refused: the put resolves to null"| CF["CONFLICT: the object changed since it was read"]
  CF -->|"Clicker and Dungeons reload the page, and take the server's copy"| RB
  CF -->|"Genshin's lease: replaced, or the start retries"| X["the page's own answer"]
```

## The page's save

The page plays the save its start returned, and the world emits the whole save on every change. The save is sent by value `apps/web/app/composables/genshin/useGenshinSave.ts`: each save is the world's whole state rather than a delta, so a later save carries every earlier change, and a save lost in flight is covered by the next one.

```mermaid
flowchart TD
  L["page loads or player changes"] --> S{"signed in?"}
  S -->|"no"| G["the browser's save, or a new player's"]
  S -->|"yes"| ST["genshin.startGenshin, the offset from the call's midpoint"]
  ST -->|"fails: the loading screen holds, and the start is retried with backoff"| ST
  ST --> M{"guest save held, and the account new?"}
  M -->|"yes"| U["upload the guest save"]
  M -->|"no, the account has one"| MG["merge by the rules in Decisions"]
  M -->|"no guest save"| A["the account's save"]
  U --> W["the world starts from the save"]
  MG --> V{"combined save passes validation?"}
  V -->|"yes"| W
  V -->|"no"| K["warn and keep the guest copy"]
  K --> A
  A --> W
  W --> C{"save requested or upload settled"}
  C -->|"same as acknowledged"| CLEAR["retire recovery copies, no upload"]
  C -->|"pending on account"| HIT{"already journaled by this session?"}
  HIT -->|"yes"| READY["validated snapshot ready for upload"]
  HIT -->|"no"| VALID{"pending save passes the schema?"}
  VALID -->|"no"| KEEP["keep the last valid recovery copy"]
  VALID -->|"yes"| J["write genshin-pending:{userId}:{sessionId} when storage permits"]
  J --> READY
  READY -->|"save requested for the same player"| SV["one save at a time through genshin.saveGenshin"]
  READY -->|"player changed"| OUT["leave the recovery copy with its owner"]
  C -->|"pending as guest"| LS["localStorage under the same schema"]
  SV -->|"CONFLICT"| R["replaced: the page stops saving and offers to take the game back"]
  RP["replaceSession UserEvent, the replacing session's id"] -->|"not this session"| R
  R -->|"Take back reloads the page"| ST
```

The world reads its initial save once. The route keys the game by the user ID from Nuxt's session, so a change of player disposes the old world and its start retries together. A refresh for the same user keeps both. The save scope captures that ID for its journal and checks the live session before uploading. On an account switch the outgoing scope can still write its own recovery copy.

The page compares the latest save with the last acknowledged value in one place. Startup, save requests, page exit and upload replies all use that comparison. A successful journal write lets the page reuse the validated snapshot while its JSON is unchanged. A failed browser write leaves the previous copy intact and the next attempt retries storage. The upload can proceed in either case.

Saves go one at a time through `apps/web/app/services/shared/createSingleFlight.ts`. A request during an upload runs once after the reply, using the newest snapshot and the ETag returned by the last acknowledgement. A reply alone updates recovery without starting another upload. A save the schema refuses is logged and shown to the player.

The page sends pending changes on the autosave interval (`AUTOSAVE_INTERVAL_MS` in `apps/web/app/composables/genshin/useGenshinSave.ts`), immediately after a grant and when the page is left. On leaving, the page writes the journal before it sends.

Each store registers its save slice and the refs that should trigger an immediate save together. For example, the profile saves both the namecard and the birthday, but only setting the birthday triggers a grant. A store that registers after sync starts contributes to the save immediately. Registration itself triggers no grant.

The save store watches those refs in each owner's scope. A change advances a shared revision synchronously. The sync updates the host's snapshot on every change and observes the revision once per tick, so a wish with its spend and pity reaches the host as one grant with both changes. The revision stays local and never enters the save.

Signed out, the page plays the browser's copy under the `genshin-save` key `apps/web/app/services/shared/LocalStorageKey.ts`, in the same schema. It is read as plain JSON, so its instants reach the schema as the ISO strings they are stored as. Sign-in reads the guest copy when the start answers, uploads it for a new account and merges it for an existing one.

The page checks a merge before the world starts. Two valid saves can contain more distinct landmarks together than the account can store. If validation fails, the page warns the player and opens the account's save with any recovered journal. The browser keeps the guest copy for a future import. A later account save cannot acknowledge that rejected import.

For an accepted import, the page retains the guest's original JSON until the account holds the merged save, including across a failed upload and a later retry. Cleanup checks the stored text against that original before removing it, since another tab may have saved again. The comparison uses the text the browser held before schema defaults were applied. A different copy is left alone. A write between the check and removal remains possible because localStorage offers no transaction across them.

A signed-in start that fails does not fall back to the browser's copy. The page holds its loading screen and retries the start with backoff, doubling from a base to a cap, both named in `apps/web/app/services/genshin/constants.ts`, and the page's Retry cuts a wait short. Every attempt sends the page's one session id, so a retry of an attempt whose write landed is answered that attempt's start. The save loads in the background. The timer, a manual retry and cancellation each release the timer and abort listener for that wait. A failure received after cancellation starts no further wait.

The save a page has not had acknowledged is kept in a journal under the account and the session that holds it, `genshin-pending:{userId}:{sessionId}` `apps/web/app/services/shared/LocalStorageKey.ts`, in the save's own schema. The same schema check guards uploads and journal writes, including when a reply arrives or the page closes. An invalid change leaves the previous recovery copy intact. The page tries to write each valid pending save before sending it and clears the journal when the account acknowledges the latest save. A storage failure still allows the upload. The next start reads the journal of the session it replaced from the browser as it answers, rather than from a copy the page kept, since another window of the browser may have written it since, and adopts it.

The page writes a valid pending save directly to browser storage on teardown because Vue has already stopped its storage watcher by then. Saving touches only the page's own key, so a delayed acknowledgement or a replaced page's late write cannot reach the journal of the page holding the lease. One key per account was rejected: a page then has to tell whether the journal it finds is from a session before or after its own, and session ids cannot say, since a page whose failed start was retried takes the lease from a page that opened after it.

Sending a save invalidates the page's comparison with the last acknowledged value. The write may land even if its reply is lost, so an undo to that earlier value must also be journaled and sent. The next acknowledgement supplies the new baseline.

A start keeps the adopted journal until the page writes its own copy or the account acknowledges the save. If the browser is full, the previous copy survives while the request is pending. If reading that key throws, the page loads the account save and leaves the unread key alone. Browser storage and the account write cannot commit together. Only the immediate predecessor is eligible for automatic recovery, so closing the new page before either write succeeds can still strand the older copy.

The page discards other journals the browser held when it sent the start. Those sessions held the lease earlier, since a session only journals after its start answers. A journal that appeared during the request may belong to a later session and is left alone. Taking the game back reloads the page directly so the normal start replaces the last holder and can adopt its journal. Claiming a lease before reloading would put an empty session between them.

The server's clock answers every start and save, and the page keeps its offset from the call's midpoint, re-taken on each acknowledgement `apps/web/app/composables/genshin/useGenshinSave.ts`. A replaced session is told over its user socket when that socket is open, and otherwise by its next refused save.

## Write budget

Each cause of a write, per player-hour of play:

- **The autosave interval:** one save per interval, and only when the save differs from the last one stored. Idle play sends nothing, and a player who changes something every interval sends one save per interval.
- **A grant:** one save at once, through the same single-flight. A grant made while a save is in flight is sent once after it settles, so a burst of pickups costs one save per round trip rather than one each.
- **Leaving:** one save when the page is hidden or left, written after the journal.
- **A start:** one read and one write per page load. A failed attempt whose write had not landed is one more read and one more write, and one whose write had landed is one more read, answered as that start.
- **A refused save:** one more read and one more write, and only when another write landed under the same object.

The cost basis is the operations: each write is one billed write operation on the `genshin-assets` bucket, and each read is one read. A write carries the save's own JSON, held under the request limit at its ceiling `packages/genshin-world/src/services/save/constants.ts`, before the blob-state's zstd compression `packages/db/src/services/storage/writeJsonBlob.ts`. The page restates no price, since the [R2 pricing page](https://developers.cloudflare.com/r2/pricing/) gives it. The per-save CPU cost on the client and the server is measured by `saveGenshin.bench.ts`, whose committed report `apps/web/server/services/genshin/saveGenshin.bench.md` is the number to quote.

## Decisions

- **The lease lives in the save object.** The session id is written in the same object as the save `apps/web/server/models/genshin/GenshinSaveEnvelope.ts`, so one ETag covers both, and no D1 table, service or migration is added. A separate lease object would leave a window between the lease check and the save write that the ETag cannot close.
- **A stale write is refused, never merged `apps/web/server/services/genshin/checkIsGenshinSessionCurrent.ts`.** With one live session per account, two copies of a save cannot diverge, so the only merge is a guest's, below.
- **The ETag is the lease.** A save under the ETag its session last got is one write, and a refused one is read once `apps/web/server/services/genshin/saveGenshin.ts`. Only the session's own earlier write is written over, and any other session's envelope is a replacement. A changed object is never merged, and a refused write of the session's own is a replacement too. A start that loses a race with another start is replaced the same way, since the other start holds the lease.
- **Every blob-state save goes through the shared path, and the Genshin lease is one caller of it.** The Clicker and Dungeons save the same way `apps/web/server/services/blobState/writeBlobState.ts`, as the [conditional writes](../../architecture/conditional-writes/design.md) page describes. The Genshin start and save write through the same service, with the lease's own rules in front of it.
- **Saves are by value, one at a time `apps/web/app/services/shared/createSingleFlight.ts`.** Each save is the world's whole state, so the newest save supersedes the ones before it and a lost save costs nothing the next one does not carry. Sending one at a time keeps every save built on the ETag the last acknowledgement returned.
- **The save fits one request.** The request size limiter admits the size `MAX_REQUEST_SIZE` names for any body, whatever its `Content-Type` (`apps/web/shared/services/app/constants.ts`, read by `apps/web/configuration/security.ts`), and the save's ceiling is held under it, so a save is never refused for its size on the way in.
- **A start is idempotent across its page's retries `apps/web/server/services/genshin/startGenshin.ts`.** The page generates one session id and sends it with every attempt. An object already under that id answers the start its first write took, from the session that write replaced, which the envelope keeps, so a lost response is never read as a replacement of the page's own lease, and a guest's save is never uploaded over an account that the first attempt already created.
- **A replaced session is told over the user's socket, and by the refused write as the fallback.** A start that replaces a session calls the user's User object `replaceSession` with the replacing session's id, which sends a `replaceSession` UserEvent carrying `{ sessionId }` to each of the user's sockets. A session with no socket open when it is sent hears nothing, and is replaced by its next refused save `apps/web/server/services/genshin/startGenshin.ts`.
- **A signed-in start that fails blocks the page.** The browser's copy is a guest's save or a new player's, so a signed-in player whose start fails must not play it. The page waits on its loading screen with a Retry, and the retries back off so an outage is not hammered `apps/web/app/services/genshin/getGenshinStartRetryDelayMs.ts`.
- **The unacknowledged save is journaled per account and session.** A page can be closed the moment it is hidden, before its save lands, so the save it holds is written to the browser under `genshin-pending:{userId}:{sessionId}` at once, not sent, and each save is written there before it is sent. A start adopts that journal only when it replaced the session that wrote it `apps/web/app/composables/genshin/useGenshinSave.ts`, reading it from the browser as the start answers. The journal is never older than a save the account may hold under that session, so adopting it cannot roll the account's save back past one it acknowledged. A journal that does not parse or that the schema refuses is discarded.
- **A save is validated before it is sent.** The schema the server parses is run on the client first `apps/web/app/services/shared/parseJsonWithSchema.ts`. A save it refuses is logged and shown, is not sent and is not marked saved.
- **A guest's save merges by a pure rule, slice by slice `packages/genshin-world/src/services/save/mergeGenshinSave.ts`.** A record of a settlement that paid into or out of the bag or the wallet is the account's copy, since the merge keeps the account's bag and wallet except the primogem refill count from the same game day, which takes the larger of the two copies, and a guest's copy of one would claim a payment the account never received or charge one it never made. That covers each mail's claimed state (a mail only the guest holds merges unclaimed), the character trial stages claimed, the games rewarded, the domains cleared, the Adventure Rank rewards claimed, the statues' found Oculi and regions, whose Oculi came out of the bag, the Reputation bounty and request claims, the Spiral Abyss's rewards claimed, the shop purchases, each processing queue, active and unclaimed expeditions, paid forge orders, the day's forge points, the quests' progress, each kind of wish's pity and history, the enemies' respawns, the crafted counts, the cooking proficiencies, the Frostbearing Tree's progress, the investigation day and the puzzles. The bag, the wallet, the party, the opened chests and the realm's placements are the account's copy too, and a same-day Primogem refill count takes the larger, as a count of refills within a day only grows. Learned forge recipes from both saves carry over. The landmarks and the achievements are grow-only: landmarks union, and an achievement keeps the larger count and the earlier moment it was finished. The Archive's opened entries union by section, and each Living Being's defeat count keeps the larger. The Adventure EXP and each character's Companionship EXP keep the larger. Each character both copies hold is the copy further on, by its level and then its constellations, kept whole so its weapon and artifacts stay one copy's, and its copy count takes the larger; a character only the guest holds is kept. Mondstadt's Reputation keeps the further, by level and then by EXP. The account keeps its chosen name and birthday. Each unset value comes from the guest. The birthday's delivery year stays with the selected birthday so the merge cannot erase it or apply it to a different birthday. The map's pins are the account's, then the guest's at the places where the account has none, up to the most the map holds. A new account takes the guest's save as it is.
- **The bag keeps no names.** An entry stores the item's id in the game's tables, the bag's own id and count, and a weapon's or an artifact's level. Its definition, and so its name in the reader's language, is read from the game's tables as the save loads `packages/genshin-world/src/services/save/toInventory.ts`: a weapon's from the weapon table, whose id the entry names, and any other item's from the materials table, each name read by its text id from the name-text chunks. A bag reads in whichever language the reader plays.
- **The save's slices are the game's ids and counters.** A wallet's currencies, the instants as ISO strings, the unlocked landmark ids, each carried quest's progress by id, each achievement's count and finish moment by id, each defeated enemy's respawn instant by its spawn key, the characters held by id with their copy counts and each kind of wish's counters. The namecard the profile shows is one id, 0 for none `packages/genshin-world/src/models/save/GenshinSave.ts`. The world's rules derive everything else on load.
- **The save's slices have no defaults.** A slice a save predates is a save the backfill has not reached, not a shape to read, so the schema refuses it `packages/genshin-world/src/models/save/GenshinSave.ts`, and the objects in storage are backfilled to the shape in the change that added the slice (the backfills skill). A new player's save is written whole, never with a slice left out.
- **A character's Companionship EXP is kept once, in the save's `companionshipExp` by the character's id.** A loaded character reads it from there `packages/genshin-world/src/services/save/toCharacters.ts`, and a save writes each character's back, so a character the roster lacks keeps its saved EXP.
- **Reputation and Companionship EXP are gained in the world, and saved.** Reputation EXP is added when a reward is paid (`payReputationReward`, `packages/genshin-world/src/store/progression/reputation.ts`), and Companionship EXP by `gainCompanionshipExp` (`packages/genshin-world/src/composables/world/session/useWorldOutcrops.ts`, `packages/genshin-world/src/composables/world/session/useWorldTrounceBlossoms.ts`).
- **A camp's respawn instant is saved for a camp with no boss, on the server's clock.** Each defeat there writes its instant in the save as the server's clock reads it `packages/genshin-world/src/models/save/GenshinSave.ts`, through the offset the session holds, so a reload and another device read one moment. The boss camp's defeat keeps its moment in the save, beside the Trounce Blossom it left and the teleports into each area (`packages/genshin-world/src/models/enemy/BossDefeatSave.ts`, `packages/genshin-world/src/models/bosses/TrounceBlossomSave.ts`, `packages/genshin-world/src/models/map/LastTeleportsSave.ts`), since its return waits on the claim or a teleport out of its area, which a reload would otherwise lose. A passed instant stays in the save until the enemy is defeated again.
- **The boss slices and the fishing catches are optional, with no backfill.** `bossDefeats`, `trounceBlossoms`, `lastTeleportAts` and `fishingCatchAts` are optional, absent from a save that holds none of them. No stored save fails its schema, so no backfill is owed (the `backfills` skill's list), and a save writes each only once it holds one.
- **The save's bounds are the game's counts, and its ceiling is set by hand.** The bag's kinds of item are bounded by the kind limit declared in `packages/genshin-world/src/services/inventory/constants.ts`, which cites the wiki's Inventory page. Each tab counted on its own is bounded by its room, which [inventory](../inventory/design.md) reads from the game's record. A stack is at most the highest maximum an item is held at. Every stack is bounded by that one ceiling, `MAX_ITEM_QUANTITY` in `packages/genshin-world/src/services/inventory/constants.ts`, rather than by its own item's maximum. The ceiling is set by hand to the largest stack limit a published bag item has, and the items builder checks it, refusing an item past it (`scripts/src/services/genshinAssets/items/buildItems.ts`). Most items stack to their own `stackLimit` (`{cache-root}/genshin-wiki/Page_Inventory.json` line 15), and `addInventoryItem` clamps each pick up by it. Checking each stack against that limit would need the item table where the save is read, which the save's schema is not given. The bag entry's schema refuses a quantity past `MAX_ITEM_QUANTITY` for every item (`inventoryItemSaveSchema`'s stack entry in `packages/genshin-world/src/models/inventory/InventoryItemSave.ts`). The achievements are at most the count of the game's achievement table `packages/genshin-world/src/data/achievements/achievementCount.json`, which `genshin:assets achievements` writes beside the table. The other collections keep typed bounds in `packages/genshin-world/src/services/save/constants.ts`, and every id is at most `MAX_SAVE_ID_LENGTH` characters. An achievement's, a character's and a recipe's id keys its record as the number's own decimal, with no sign or leading zero (`packages/genshin-world/src/models/shared/numericSaveIdSchema.ts`), since the save is read back by the number, so no two keys of one record read back as the same id. The serialized document's ceiling, `MAX_GENSHIN_SAVE_LENGTH`, is computed there as a skeleton of the fixed slices at their largest plus each collection's cap times its longest entry, so no literal sets it. A save at every cap passes it (`packages/genshin-world/src/models/save/GenshinSave.test.ts`). The world refuses a pickup past a full category, as the game does, through [inventory](../inventory/design.md). The bag's item list is bounded by `MAX_STORED_INVENTORY_ITEM_COUNT`, set by hand at 10,000 in `packages/genshin-world/src/services/save/constants.ts`: the game's kinds and rooms together are 9,600, so the ceiling sits above them and every bag the game allows is stored. The rooms come from the record, which the schema cannot await at import, so the count is a named ceiling of the kind the mail's is, and no test ties it to the record.
- **The new player's save is the empty one, with its Original Resin at the game's cap.** It holds the wallet a new player holds, an empty bag, Mondstadt's Reputation at its first level, and nothing else (`packages/genshin-world/src/services/save/constants.ts`). The Original Resin is the record's `originalResinCap` from the epoch, which `createStartingGenshinSave` sets where the save is made: the server's first start of a missing save, and a guest's first load on the client, so no stored save holds a figure it did not read from the game.
- **An object that does not parse is an error, never a reset.** The start and the save answer a logged error and leave the object, since the save is the only copy the player has `apps/web/server/services/genshin/readGenshinSaveState.ts`. The reset the latest-shape-only standard describes stays with the Clicker and Dungeons reads.
- **Genshin saves do not count against the storage quota.** Its writes go through the blob-state path, which does not charge the ledger, so the quota never refuses a save. `apps/web/server/services/blobState/writeBlobState.ts` imports only the JSON write, and `apps/web/server/services/genshin/writeGenshinSaveEnvelope.ts` calls no ledger. The save's own size is still bounded: the schema refuses one past `MAX_GENSHIN_SAVE_LENGTH` `packages/genshin-world/src/services/save/constants.ts`, as the bounds in `packages/genshin-world/src/services/save/constants.ts` derive it. The [storage quotas](../../resource/storage-quotas/design.md) page's what-is-not-counted list records it.
- **A save is the player’s own, so the server checks its shape and size and not its progress.** A reward, an experience total or a star count is computed by the client and stored as sent. A client that edits them changes its own game and no other player’s, since a save holds no state anyone else reads, so this is an accepted risk and not a missing server rule. A value that another player can read would be decided on the server (`openspec/specs/architecture/security/server-authority/design.md`).

## Camp capacity

Each cleared camp contributes one ID and position. Respawn times use the combined camp and member ID. The region tests check that camp IDs are unique across files and that all camps and members fit their respective limits. Counting every member gives an upper bound because boss camps store defeats separately. The serialized size limit grows with the camp limit. Existing saves retain their shape.

## Key files

Paths relative to the repository root.

| File                                                                                   | Role                                                                                                                     |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `apps/web/server/trpc/routers/genshin.ts`                                              | `startGenshin` and `saveGenshin`                                                                                         |
| `apps/web/server/services/genshin/startGenshin.ts`                                     | take the lease in one GET and one conditional put, returning the replaced session and the new ETag                       |
| `apps/web/server/services/genshin/saveGenshin.ts`                                      | one write under the session's ETag, one read when a refused write was the session's own                                  |
| `apps/web/server/services/genshin/writeGenshinSaveEnvelope.ts`                         | the write through `writeBlobState`, its CONFLICT refused as a replacement                                                |
| `apps/web/server/services/genshin/saveGenshin.bench.ts`                                | the save's cost: the client's stringify, validate and request body, the server's conditional put and its refused rewrite |
| `apps/web/server/services/genshin/readGenshinSaveState.ts`                             | the object's ETag and its parsed envelope; an object that does not parse is an error, never a reset                      |
| `apps/web/server/models/genshin/StartGenshinInput.ts`                                  | the start's input: the session id the page generated, sent with every attempt of its start                               |
| `apps/web/server/models/genshin/SaveGenshinInput.ts`                                   | the save's input: the save, the session id and the session's ETag                                                        |
| `apps/web/server/services/genshin/startGenshinSession.ts`                              | the lease rule: a new session replaces the old, keeps its save and keeps the session it replaced                         |
| `apps/web/server/services/genshin/checkIsGenshinSessionCurrent.ts`                     | the write rule: only the current session's id matches                                                                    |
| `apps/web/server/models/genshin/GenshinSaveEnvelope.ts`                                | the object's shape: the save, the session id and the session a start replaced                                            |
| `apps/web/server/services/blobState/readBlobState.ts`                                  | the object's ETag and JSON from one download, decoded through `decompressJsonBlob`                                       |
| `apps/web/server/services/blobState/writeBlobState.ts`                                 | the write under the ETag, create-only when none, a refusal as CONFLICT                                                   |
| `apps/web/server/trpc/procedure/blobState/createReadBlobStateProcedure.ts`             | the shared read: `{ data, etag }` for Clicker and Dungeons, an error for a save it cannot parse                          |
| `apps/web/server/trpc/procedure/blobState/createSaveBlobStateProcedure.ts`             | the shared save: `{ data, etag }` in, the new ETag out                                                                   |
| `apps/web/app/services/trpc/checkIsTRPCConflict.ts`                                    | the page's test for a CONFLICT answer                                                                                    |
| `packages/genshin-world/src/save.ts`                                                   | the save's entry for the server, `genshin-world/save`                                                                    |
| `packages/genshin-interface/src/save.ts`                                               | the kinds of wish the save keys its counters by, and the bag's tabs, `genshin-interface/save`                            |
| `packages/genshin-world/src/models/save/GenshinSave.ts`                                | the composed save schema, every slice required, and its size bound                                                       |
| `packages/genshin-world/src/models/save/GenshinSaveState.ts`                           | the systems as the world reads them                                                                                      |
| `packages/genshin-world/src/models/character/CharacterSave.ts`                         | the characters slice: one held character by id, its progress, weapon, artifacts and copy count                           |
| `packages/genshin-world/src/models/inventory/InventorySave.ts`                         | the bag's slice, its entries by item id                                                                                  |
| `packages/genshin-world/src/models/inventory/WalletSave.ts`                            | the wallet's slice, with the Original Resin instants as ISO strings                                                      |
| `packages/genshin-world/src/models/map/UnlockedLandmarkSave.ts`                        | the unlocked landmarks' slice                                                                                            |
| `packages/genshin-world/src/models/quest/QuestProgressSave.ts`                         | the carried quests' progress slice                                                                                       |
| `packages/genshin-world/src/models/shared/numericSaveIdSchema.ts`                      | a record's numeric id key, the id's own decimal                                                                          |
| `packages/genshin-world/src/models/achievement/AchievementProgressSave.ts`             | the achievements' progress slice, each finish moment an ISO string                                                       |
| `packages/genshin-world/src/models/adventureRank/AdventureExpSave.ts`                  | the Adventure EXP slice                                                                                                  |
| `packages/genshin-world/src/models/gcg/CardGameExpSave.ts`                             | the card game's Player EXP slice, the EXP its Player Level is read from                                                  |
| `packages/genshin-world/src/models/adventureRank/WorldLevelAdjustmentSave.ts`          | the World Level adjustment slice, its change moment as an ISO string                                                     |
| `packages/genshin-world/src/models/friendship/CompanionshipExpSave.ts`                 | the Companionship EXP slice, by character id                                                                             |
| `packages/genshin-world/src/models/reputation/ReputationProgressSave.ts`               | Mondstadt's Reputation slice                                                                                             |
| `packages/genshin-world/src/models/reputation/ReputationBountyHuntSave.ts`             | The bounty taken and not yet claimed, optional; its week's claims are the save's `reputationBountyClaimedAts`            |
| `packages/genshin-world/src/models/wish/WishPityMapSave.ts`                            | the wish counters' slice, keyed by the kind of wish                                                                      |
| `packages/genshin-world/src/services/save/constants.ts`                                | the bounds, the ceiling derived from them, the slices' empty values and the new player's save                            |
| `packages/genshin-world/src/services/inventory/constants.ts`                           | the kind and per-item bounds the save's bag is checked against                                                           |
| `packages/genshin-world/src/data/achievements/achievementCount.json`                   | the count of the achievements the table keeps, which the achievement slice is bounded by                                 |
| `packages/genshin-world/src/services/save/toCharacters.ts`                             | the characters read from their save, each with the Companionship EXP its id keeps                                        |
| `packages/genshin-world/src/services/save/toCharacterSaves.ts`                         | the characters written as their save, each with its copy count                                                           |
| `packages/genshin-world/src/services/save/toInventory.ts`                              | the bag read from its save, each definition read by item id, a weapon from the weapon table                              |
| `packages/genshin-world/src/services/save/toInventorySave.ts`                          | the bag written as its save, each entry by item id                                                                       |
| `packages/genshin-world/src/services/save/toAchievementProgressMap.ts`                 | the achievements' progress read from its save                                                                            |
| `packages/genshin-world/src/services/save/toAchievementProgressSave.ts`                | the achievements' progress written as its save                                                                           |
| `packages/db/src/services/storage/decompressJsonBlob.ts`                               | the zstd decode every server reader of a JSON object shares                                                              |
| `packages/db/src/services/storage/writeJsonBlob.ts`                                    | a write under conditions, returning its ETag and stored length                                                           |
| `packages/db-schema/src/models/realtime/UserEvent.ts`                                  | the user socket's event union, with the `replaceSession` frame a start sends                                             |
| `apps/web/app/pages/genshin.vue`                                                       | The game and its save scope mounted together for one player                                                              |
| `apps/web/app/composables/genshin/useGenshinSave.ts`                                   | the page's save: start with retry, offset, autosave, grant, leaving, journal, guest merge                                |
| `apps/web/app/services/shared/createSingleFlight.ts`                                   | one save in flight, and one trailing run for every call made meanwhile                                                   |
| `apps/web/app/services/shared/parseJsonWithSchema.ts`                                  | the one parse of a stored save or journal: plain JSON, then the schema, or none                                          |
| `apps/web/app/services/genshin/getGenshinStartRetryDelayMs.ts`                         | the wait before a start's next attempt, doubling to a cap                                                                |
| `apps/web/app/services/shared/LocalStorageKey.ts`                                      | the `genshin-pending:{userId}:{sessionId}` key of the journal and the `genshin-save` key of the guest's copy             |
| `apps/web/app/services/genshin/readGuestSave.ts`                                       | the signed-out save, read through `parseJsonWithSchema` so its instants read                                             |
| `apps/web/app/components/Genshin/Index.client.vue`                                     | the page wiring the save into the world, the loading progress, the retry and the replaced dialog                         |
| `packages/genshin-world/src/store/progression/party.ts`                                | the combat roster, starting from the saved characters and the Traveler alone when there are none                         |
| `packages/genshin-world/src/composables/useWorldSaveSync.ts`                           | the save written on each change: the registered slices, then the root's remainder of the save state                      |
| `packages/genshin-world/src/store/session/save.ts`                                     | the collector: each owner registers its `toSave` when its store is set up, and the slices merge over the empty save      |
| `packages/genshin-world/src/store/progression/tips.ts`                                 | the tips shown and queued, the slice `tips`, started from the saved state and registered with the collector              |
| `packages/genshin-world/src/store/encounters/camps.ts`                                 | the camps cleared, the slice `clearedCamps`, recorded from the session's clear events and registered with the collector  |
| `packages/genshin-world/src/components/World/Session/Index.vue`                        | the world reading each system from the save and emitting the whole of it                                                 |
| `packages/genshin-world/src/services/save/readGenshinSave.ts`                          | the save read into the world's systems                                                                                   |
| `packages/genshin-world/src/services/save/toComposableGenshinSave.ts`                  | the world's composable systems written as the save; each store's slice is its `toSave`                                   |
| `packages/genshin-world/src/services/save/mergeGenshinSave.ts`                         | the guest's save merged into the account's, slice by slice                                                               |
| `apps/web/shared/services/achievement/definitions/ClickerAchievementDefinitionMap.ts`  | the clicker achievements' conditions, read from the save's `data` key                                                    |
| `apps/web/shared/services/achievement/definitions/DungeonsAchievementDefinitionMap.ts` | the dungeons achievements' conditions, read from the save's `data` key                                                   |

## Notes

- The read is a start: there is no separate read procedure `apps/web/server/trpc/routers/genshin.ts`.
- The start's own write can fail its precondition when two starts race `apps/web/server/services/genshin/writeGenshinSaveEnvelope.ts`, as when the game opens in two tabs at once. The one that lost gets the same CONFLICT a replaced save does, and the start is retried like any failed start: the page's loading screen waits for it, and the browser's copy never stands in for the account's.
- The request body is validated by the procedure's input schema before the write, and a refused one costs one read and the envelope's parse.
- At a full bag, most of the client's time goes to the transformer's walk of the save, not to the JSON it produces, so the request body task in `saveGenshin.bench.md`, not its stringify, is the number a client speedup has to move.

## Open

- [ ] **a new player holds Original Resin at its cap from the epoch, with Mondstadt's Reputation at its first level** — the cap is the record's `originalResinCap` (`createStartingGenshinSave`), from the epoch (`EMPTY_WALLET`'s `originalResinChangedAt`). The cached Reputation page gives no starting level, so a new account's save would settle that.
