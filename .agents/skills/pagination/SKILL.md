---
name: pagination
description: Apply when building or reviewing a paginated list, an infinite-scroll feed, a search-as-you-type input, or an offline list cache. Esposter's paginated lists, search-as-you-type inputs and offline list cache.
---

# Pagination, Search & Offline List Cache

## Settled — do not re-propose

- **A lint rule or scan for a one-page read of a cursor procedure.** A read with no `cursor` input is an infinite list's first page through `readItems`, a deliberate cap (a recent-N list, a five-row search with a See all link) or a picker's first page, and no syntax or per-function `nextCursor` check separates them. The 12 hits a per-function check raised were 8 infinite-list first pages, 3 deliberate caps and 1 mention suggestion list with no cap, which a member past the page still reaches by typing their name. A whole-list picker is held to `readAllResourcePages` by review, the one primitive for it.

## The Server and the Wire — one keyset primitive

Every read takes `createPageInputSchema(sort)`, or `createSortedPageInputSchema` where it offers named orders, over a `PageSort` it declares beside its input, and answers `Page` (`{ items, nextCursor }`, plus `count` on a first page whose surface shows a total); the server pages with `createPageSort`, `getPageWhere`, `getPageOrderBy` and `toPage`, and a read merging several sources with `toMergedPage`. The wire, the cursor and why no client chooses an order are `openspec/specs/architecture/pagination/design.md`.

## Cursor Pagination — Store + Composable + Waypoint

Every paginated list is three layers — a store on `useCursorPaginationData` (per-key lists on `useCursorPaginationDataMap`), a `useRead*` composable wrapping `readItems`/`readMoreItems`, and a component with `<StyledWaypoint>` — never a raw array or a component calling the read; an SSR'd list passes an `AsyncDataKey`, and a keyed write names its key where it is issued (`references/cursor-pagination.md`).

## StyledWaypoint — Infinite Scroll

`<StyledWaypoint>` loads the next page, never a Load-more button with a flag of its own; its observer is never torn down, and a default slot replaces its loader entirely (`references/cursor-pagination.md`).

## Search-as-you-type — never hand-rolled

A server search goes through `useAutoSearch`, or `useCursorSearcher` for paginated results; data already loaded is searched with MiniSearch in a `computed`, never a hand-rolled index (`references/search-as-you-type.md`, `openspec/specs/architecture/search/design.md`).

## Bundle Ancillary Reads with the Primary Read

**An ancillary read — permissions, metadata — belongs inside the primary read composable**, batched over the page's ids, never in the component's `onMounted` (`references/ancillary-reads.md`).

## Totals Over the List

**A total over the list is the server's, answered on the list's first page, never a `computed` over the loaded rows — and a write that changes it re-reads it rather than moving it.** A keyed read's query closure never runs on the hydrating client, so it writes store state and nothing else. Both: `references/list-totals.md`.

## Re-reads After a Push

**A re-read after a push is the store's**, which snapshots the server half, pairs the timestamp watermark with the ids it already holds, and queues overlapping re-reads under one `executeMutation` key: `references/push-rereads.md`.

## Offline IndexedDB cache — self-contained

Nothing outside `usePaginationCache` touches the cache — no read composable calls `useOnline`, `readIndexedDb` or `writeIndexedDb`, and `readItems` takes no cache option (`references/offline-cache.md`).

## Deep Dives

- `references/search-as-you-type.md` — when wiring a search input that queries the server as the user types, or changing one that already does.
- `references/offline-cache.md` — when a list must survive going offline, or when adding or altering a feature cache composable.
- `references/list-totals.md` — when a surface shows a number about the whole list, or a keyed read's closure writes more than its page.
- `references/push-rereads.md` — when a store re-reads a list because a push arrived.
- `references/cursor-pagination.md` — when building a paginated list: the three layers, an SSR key, and a keyed write.
- `references/ancillary-reads.md` — when a list load needs companion data such as permissions or metadata.
