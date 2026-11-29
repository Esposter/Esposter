---
name: esbabbler-call
description: Apply when working on calls (store/message/room/call/, realtime.ts, callSession routers, /calls pages). Esposter's messaging calls.
---

# Esbabbler Calls — Implementation

Calls build on `callSessionsInMessage` (D1) + each call's `CallObject`, a Durable Object that holds the call's participants, knockers and admissions in its own SQLite. The session row persists; participants do too, while the call is live.

## Key entities

A call is one persistent `callSessionsInMessage` row whose `id` is the join code and whose object is named by that id, holding the participant, knocker and admission tables and the call's start time (`references/session-lifecycle.md`).

## Random id terminology

A call's join code is the row's `id`, made by `createId(CALL_ID_LENGTH)` — the random-id key rule is in the `drizzle` skill, `references/primary-keys.md`.

## Standalone vs room calls

Which join procedure a call takes, and what a thread call is keyed by, is in `references/call-kinds.md`.

## Call session lifecycle

The join and leave steps, in order, are in `references/session-lifecycle.md`.

## Call leave boundaries

What removes the local participant, and what does not, is in `references/leave-boundaries.md`.

## Client-side call stores

Which store owns each part of a call's client state, and the two session ids that must never be swapped, is in `references/client-stores.md`.

## Deep Dives

- `references/participant-state.md` — when reading, iterating or mutating call participants on the client, adding a field that describes one, or deciding which surface registers a session's participant frames.
- `references/permissions-and-admin-actions.md` — when adding a `RoomPermission` bit or an `AdminActionType`, or wiring an admin action hook into the call stores.
- `references/standalone-lobby.md` — when working on `/calls` or `/calls/[id]`: the shareable link, pre-join states, and knock/admit.
- `references/session-lifecycle.md` — when changing what a call persists or holds in memory, or a join or leave step.
- `references/call-kinds.md` — when a change touches how a call is joined or where it lives.
- `references/leave-boundaries.md` — when something might remove the local participant from a call.
- `references/client-stores.md` — when client call state is read or added.
