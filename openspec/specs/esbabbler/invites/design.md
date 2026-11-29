# Invites

Rooms are joined through invite links: a 256-bit random code (`invitesInMessage.id`, from `generateSecretToken`, 43 base64url characters) embedded in a shareable `/messages/invite/[code]` URL. Each member holds at most **one** invite per room; creating with new options replaces their old link. The code is kept whole in the row, not hashed like a webhook's or a program's credential: the room's admins read it back from the list to share it again, and a hash could only be regenerated, which would replace a live link still in use. Invites carry Discord's two options — **expire after** (30 minutes … 7 days, or never) and **max uses** (1 … 100, or unlimited).

## Managing a room's links

The **User Management → Invites** settings panel is the management half of the dialog that creates them: every
active link in the room, each with its creator, its uses against its cap, its expiry and a revoke. The room-wide
pause sits above the list, closing the room without touching a single link.

The two acts are gated differently, and the split is the point. **Creating** an invite is `ManageInvites`, which
the default `@everyone` role carries. **Acting on somebody else's** link is `ManageRoom`: a permission every
member holds by default cannot also be the gate on a control over other people's links, which is the same line
Discord draws between creating an invite and managing the server's. `revokeInvite` is one procedure either way —
the predicate drops the owner clause for a caller holding `ManageRoom` rather than the procedure forking.

The list reads what a joiner could actually use — expired and exhausted rows are filtered by
`checkIsInviteUsable`, the same predicate every other reader applies, rather than by a second copy of it in SQL. The walk is ordered by creation, newest first, with the id only breaking a tie, since an invite id is a random secret rather than a time-ordered one.
The filter runs after the page is cut rather than before, so a page can render fewer rows than it read and the
cursor still names the oldest row read: a batch of lapsed links narrows one page instead of ending the walk short
of the usable links behind it.

## How it works

```mermaid
flowchart TD
    dialog["Invite friends dialog<br/>expire-after and max-uses selects"] -->|createInvite| create["createInvite<br/>replaces the old link"]
    create --> row[("invitesInMessage<br/>expiresAt · maxUses · uses")]
    joiner["User with token"] -->|joinRoom| check{"one batch: count the use, then the membership"}
    row --> check
    paused[("rooms.isInvitePaused")] -.->|"set — answered like an unknown token"| check
    check -->|row returned| member["Joined room"]
    check -->|"no row (expired · exhausted · unknown)"| invalid["one NOT_FOUND error<br/>— doesn't leak which"]
    row -.->|"inert when expired/exhausted"| reads["readInvite / readMyInvite<br/>treat as absent, readMyInvite tombstones"]
```

- **Create**: the invite dialog's selects drive `createInvite`; option values come from `InviteExpireAfterMinutesMap` (never manual minute math) and `INVITE_MAX_USES_OPTIONS`. The `0` sentinel means never expires / unlimited uses; `maxUses` stores it as-is (the column is `notNull().default(0)`), while `expireAfterMinutes` maps to a null `expiresAt` since timestamps have no empty value. Changing an option with a live link regenerates it. The dialog shows the real state ("expires in 7 days", "5 uses remaining") from the returned row.
- **Join**: `joinRoom` runs one batch of two statements. The first consumes a use, and matches only while the link is live and admits the caller: unexpired (`expiresAt` null or still in the future), under its cap (`maxUses` zero, or `uses` below it), and the caller holds no live membership of the room. The second writes the membership, reviving a tombstone a removal left, and writes only when the first consumed a use (`changes()` reports the first statement's rows). So two concurrent joins can't both consume a use, and a second join at once finds the membership the first wrote. Expired, exhausted, and unknown tokens all produce the same `NOT_FOUND` error.
- **Pause**: `roomsInMessage.isInvitePaused` closes the room to every link at once without deleting any of them — the control for a raid in progress, which the links have to survive. While it is set `joinRoom` answers a live link exactly as it answers an unknown one, so an outsider learns nothing about why, and the link's statement matches nothing while the room is paused, so no use is consumed and pausing costs a link nothing. `createInvite` refuses too: a paused room minting credentials nobody can use is a slower way of handing out dead links. The button is a `ManageRoom` write through `updateRoom`, like every other room field, and it carries the shape of the act rather than one shape for both: `Pause Invites` is an error button because it closes the room, `Enable Invites` is the primary one because it is what the reader of a paused room came to do, and the paused state says so in a warning line beside it rather than a note under it.
- **Revoke**: a tombstone rather than a removal — the token is the credential, so a tombstone stops it working in every live read, and the answer names the row at its version, so a reader holding the link drops it on that answer. `readInvite` treats a tombstone as unknown, as it treated a missing row. A member revokes their own link; a caller holding `ManageRoom` revokes any of them, from the settings panel above.
- **Cleanup**: no timer — expired/exhausted rows are inert. `readInvite` (the landing page) treats them as absent, `readMyInvite` tombstones a lapsed one it reads, and `createInvite` tombstones the link it replaces and answers it as `replacedInvites`, so the reader's held link leaves on the same answer.
- DM rooms reject invites entirely (see [friends and DMs](../friends-and-dms/design.md)); banned users are rejected at join.

## Procedures

The invite router, `server/trpc/routers/invite.ts`, holds every procedure over the invite table; `joinRoom`, which consumes a link, is the room router's (`server/trpc/routers/room/index.ts`):

| Procedure                                               | Auth                             | Purpose                                                                                                      |
| :------------------------------------------------------ | :------------------------------- | :----------------------------------------------------------------------------------------------------------- |
| `createInvite({ roomId, expireAfterMinutes, maxUses })` | `ManageInvites`                  | replace own invite with a new token + options; returns the row, its creator and the links it replaced        |
| `revokeInvite({ id, roomId })`                          | member (own row) or `ManageRoom` | tombstone an invite — its `deletedAt` is what kills the token                                                |
| `readRoomInvites({ roomId, cursor })`                   | `ManageRoom`                     | the room's usable links, each joined to its creator                                                          |
| `readMyInvite({ roomId })`                              | member                           | own invite row for the dialog: the live link, or else the newest tombstone (`undefined` if there is none)    |
| `readInvite(id)`                                        | authed                           | landing-page info with the room's member count, never its members; `undefined` for unknown/expired/exhausted |
| `joinRoom(id)`                                          | authed                           | one batch: consume a use, then revive or insert the membership                                               |

## Key files

| File                                                                  | Role                                                                        |
| :-------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `packages/db-schema/src/schema/message/invitesInMessage.ts`           | table + check constraints                                                   |
| `apps/web/shared/services/room/invite/InviteExpireAfterMinutesMap.ts` | Expiry options in minutes (single source)                                   |
| `apps/web/shared/models/db/room/CreateInviteInput.ts`                 | Zod input — only the fixed option values                                    |
| `apps/web/shared/services/room/invite/checkIsInviteUsable.ts`         | shared usability predicate, client included                                 |
| `apps/web/server/trpc/routers/invite.ts`                              | every procedure over the invite table                                       |
| `apps/web/server/services/message/readMyInvite.ts`                    | own-invite read + lazy tombstone                                            |
| `apps/web/app/store/message/room/invite.ts`                           | the reader's own link per room, on the overlay                              |
| `apps/web/app/store/message/room/roomInvite.ts`                       | the panel's room-keyed list of every link                                   |
| `apps/web/app/services/message/room/invite/inviteCreateHooks.ts`      | create fan-out from the dialog to the panel                                 |
| `apps/web/app/components/Message/Model/Room/Invite/Manager.vue`       | invite manager with option selects                                          |
| `apps/web/app/components/Message/Model/Room/Invite/Dialog.vue`        | the dialog hosting the manager                                              |
| `apps/web/app/components/Message/Model/Room/Invite/Row.vue`           | the settings panel's row for a live link                                    |
| `apps/web/app/components/Message/Model/Room/Invite/FriendList.vue`    | the dialog's friends and group DMs, each with an Invite                     |
| `apps/web/app/services/message/room/invite/getInviteRecipients.ts`    | the friends and group DMs merged and ordered by recency                     |
| `apps/web/app/services/message/room/invite/getFriendRecencyMap.ts`    | each friend's newest direct message, as its place in the list               |
| `apps/web/app/services/message/shared/getNumberSelectItems.ts`        | a number's options as select items, shared with the word filter's durations |
| `apps/web/app/composables/message/shared/useNumberSelect.ts`          | a number select's string read back to the number chosen                     |
| `apps/web/app/components/Message/Friends/InviteToRoomDialog.vue`      | the friend menu's room picker                                               |
| `apps/web/app/composables/message/room/useInvitableRooms.ts`          | the rooms a friend can be invited into                                      |
| `apps/web/app/services/message/room/getDirectMessageName.ts`          | a conversation's name, shared by the list and the header                    |
| `apps/web/app/composables/message/room/useReadMyInvite.ts`            | own-invite read, arriving on the overlay                                    |
| `apps/web/app/pages/messages/invite/[code].vue`                       | invite landing page                                                         |

## Decisions

- **A group direct message is one with more than one other person in it**, so the list reads it from the participants the direct message store already holds rather than a flag of its own. The group's name is the room's own name, or the participants' names as the header shows them (`getDirectMessageName`), and its link goes in through `createMessage` as a friend's does.
- **The friend's menu picks a room rather than the friend's dialog doing it**, because the menu has no room in context. The picker lists the reader's rooms that are not paused and where they hold `ManageInvites`, and paused rooms are left out rather than listed unusable, since their link could not be sent.

- **The friends list filters the loaded friends on the client** with `searchItems`, as the direct message friend picker does, rather than a server search: the friends are already in memory, and `useAutoSearch` is for queries that leave the client.
- **Membership is read when the dialog opens**, through `readUsersByIds`, so a friend who joins while the dialog stays open still reads Invite until it is reopened. That read names a friend who has left the room too, by their account, so membership is the `isMember` flag and a friend who has left reads Invite. The list is keyed by its room, so the dialog retargeted at another room reads that room's members, and a reader with no friends sends no read at all.
- **Invite rechecks the link when it is clicked.** A link that expired or ran out of uses while the dialog stayed open is replaced first, at the default expiry and the same use limit, so a friend is never sent a link that cannot join.
- **Recency is the newest direct message a friend is in**, read from the direct message list's own order; a friend with none keeps the friends list's order behind every one who has one.

## Surfaces

Discord's arrangement, and the reason there are two: creating is a dialog, and settings lists what was created.

- **The dialog** — `Invite friends to <room>` — is opened from the room's context menu in the sidebar (**Invite people**, offered where the reader holds `ManageInvites`) and from the settings panel's **Create invite** button. It hands over a usable link the moment it opens: the read that finds no live link mints one, and a read that finds one never replaces it, because a live link may already be in someone's inbox. Its option selects then regenerate deliberately. Above the link it lists the sender's friends, the friend last talked to in a direct message first, with an **Invite** beside each: Invite sends the room's link into that friend's direct message as the sender's own message, creating the direct message where none exists, and the dialog stays open. The group direct messages the reader is in are listed in the same recency order, each with an **Invite** that sends the link into the group itself, with no direct message to create. A friend already in the room reads **Joined** and is disabled, and every Invite is disabled while the room has no usable link (paused, or none yet). The list is `MessageModelRoomInviteFriendList`, and its merge and recency order is `getInviteRecipients`; a friend's send is `inviteFriend` on the direct message store, which does not navigate, unlike `createDirectMessage`, and a group's is `inviteDirectMessage` there.
- **The friend's menu** — **Invite to room** on a friend's row, its overflow mark and its context menu alike, offered where the reader can invite into at least one room — opens `Invite <name> to a room`, a list of the rooms the reader may mint a link in and whose invites are not paused. Choosing one sends that room's link to the friend's direct message, the same send the room dialog makes, and closes the picker. The room's link is read before one is minted, through `readUsableInviteLink` on the invite store, so a live link is never replaced by a friend's pick: a read that fails alerts and sends nothing rather than minting. The list is `MessageFriendsInviteToRoomDialog`.
- **The settings panel** — **User Management → Invites** — is the management side, and where a room's invites are paused and resumed. It reads the room's whole set through `readRoomInvites` and never mounts the manager, so opening it mints nothing: it is Discord's table drawn as a list — the inviter, then the invite code, uses and expiry — one row per live link, the expiry an `hh:mm:ss` clock counting itself down, gaining a `dd:` part in front only while a day is left rather than a phrase that only moves when the page is re-read, with copy, an `Edit invite link` into the dialog on the reader's own row where they hold `ManageInvites` (the link the edit regenerates is minted under it), a revoke on any of them, and Discord's empty state when there are none.

The dialog displays from `useInviteStore`'s per-room view of the overlay; the panel reads the room's whole set through a store of its own, keyed by room so a read for the room the reader just left cannot land over the list on screen. Neither may go on showing what the other replaced. Both read the same overlay rows, so a link a create replaced or a revoke killed leaves both at once: the create's answer names the replaced link as a tombstone, and the revoke's answer is the tombstone of the row it killed. `inviteCreateHooks` is still how a new link takes the head of a panel list that has been read, without the invite store knowing the panel exists.

## Sources

- [Discord — how do I invite friends to my server?](https://support.discord.com/hc/en-us/articles/204155938-How-do-I-invite-friends-to-my-server) — "A box will appear with an invite link and direct invite buttons for the friends or group DMs that you've communicated with most recently", and "Invite to Server" from a friend's right-click menu.
