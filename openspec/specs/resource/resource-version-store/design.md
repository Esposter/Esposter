# Resource version store

A retained version of a resource — a revision of the working copy, or a published snapshot — is a row in `resourceVersions` and a content-addressed object in the `resource-assets` bucket. The object is a zstd **keyframe**, compressed on its own, or a **delta** compressed against exactly one keyframe with that keyframe's plaintext as the dictionary. Successive versions of one document differ only by the edit between them, so a version costs a small fraction of a copy: about its edit early in a segment, and over a whole segment about the square root of the document's size times the edit's ([object format](../../keyframe-store/object-format/design.md)). The storage meter moves by what the owner actually added rather than by another copy of everything they already had ([storage quotas](../storage-quotas/design.md)).

Every trigger, channel and retention rule stays what [resource snapshots](../resource-snapshots/design.md) describes. This page is only what a version _is_ on disk, and what that changes for the code that writes, reads, charges and evicts one.

## The codec

The codec is the `keyframe-store` workspace package, a general library that never sees a schema: it takes bytes and returns bytes, addresses an object by the SHA-256 of its plaintext, and decides per write whether a delta or a keyframe is cheaper. The [keyframe store's object format](../../keyframe-store/object-format/design.md) page is the reference for the promotion ratio, the segment budget and the compression parameters. Two properties of it are what the resource layer is built on:

- **Reconstruction is at most two reads.** A delta's own header names its keyframe, so there is no chain to walk and no version depends on the one written before it.
- **An object is write-once and content-addressed.** A version whose content the store already holds is a row pointing at the existing object — nothing written, nothing charged. That is the case that makes the meter honest about a save that changed nothing, and about a restore back to a version the store has.

The store's only contact with R2 is `createSnapshotObjectStore`: one resource's objects under `{id}/objects/{hash}`, written create-only so two writers of the same content cannot race, and deleted through the blob-deletion queue job rather than directly, because that path already deletes and releases the ledger entry as one retried unit.

Objects are scoped by resource rather than by owner. Successive versions of one document are where deduplication fires, an object then has exactly one payer, and every path that already takes `{id}/` wholesale — purge, and the ledger release behind it — takes the objects with it, so nothing outside the app process has to know the store exists.

The same codec works on the wire as well: a large document's save is compressed against the bytes the server stores rather than uploaded whole, with the window and level derived once in `@esposter/shared` for both encoders ([delta content saves](../delta-content-saves/design.md)).

## Taking a version

```mermaid
flowchart TD
  trigger["version trigger"] --> anchor["Read channel anchor"]
  anchor --> store["Write to the store — dedupe, delta, or promote to a keyframe"]
  store --> row[("Insert the version row — hash, base, both sizes, reason, summary")]
  row --> commit{"Inside a publish batch?"}
  commit -->|yes| claim["The publication claim commits with the row"]
  commit -->|no| charge
  claim --> charge["Charge stored bytes"]
  charge --> evict{"A revision past maxAgeMs, or past maxRetained?"}
  evict -->|no| done["Save proceeds"]
  evict -->|yes| shed["Delete those rows"]
  shed --> collect["Subtract every hash a surviving row names, as its own or as its base"]
  collect --> publish["Publish the remainder for deletion — the handler deletes and releases each"]
  publish --> done
```

Both channels take a version the same way. `prepareSnapshotVersion` reads the channel's anchor and writes the content to the store against it, and `getSnapshotVersionWrites` builds the row that makes the version visible. A revision take writes both through `writeSnapshotVersion` under the resource lock, and a publish writes them inside the batch that claims its number. The object is durable before the row exists, so a failure between the two leaves no version rather than a row naming nothing — the correct outcome for a version that was never stored. An orphaned object is adopted by the next write of the same content, never swept.

**A write and a collection of the same resource never overlap.** Both hold the resource's object lease (`withResourceObjectLock`), a row that a request takes by replacing only an expired one and releases by naming its own holder, because the gap between an object landing and its row existing is one a concurrent eviction could otherwise fall into: it reads the surviving rows, finds nothing naming the hash the write is about to record, and frees the object — or the anchor it decodes against — under a row that then names something unreadable. Under the lock a collection either sees the row or runs before the write reads its anchor, in which case the write finds the anchor gone and honestly starts a new lineage. The lease is keyed on the resource id, so unrelated resources never wait on each other. A holder that never releases it, having crashed, frees the resource when the lease expires, and a request that cannot take it within a bounded wait is refused rather than queued.

**A write that lands second learns it lost.** Two writers of the same content both find nothing stored, and each encodes against its own anchor. The object write is create-only, and its refusal is passed back as the object store's answer rather than swallowed: the loser reads the header the winner stored and records that base, deduplicated and uncharged, because a row carrying the loser's own base would name a keyframe the stored delta never decodes against, and a charge for its bytes would be for bytes it never stored.

**The anchor is derived, never stored.** A channel's anchor is its newest row whose base is empty, and the bytes anchored to it are the stored sizes of the rows above it — `readSnapshotAnchor` answers both from the primary key. A column holding either would be a second source of truth for what one indexed read answers, and one that could disagree with the rows after a failed write.

**The charge is separate from the write**, because a publish takes its version inside the batch that claims `publishVersion`, and D1 holds no transaction open across that batch and a charge. `chargeSnapshotVersion` runs after the batch and charges exactly the stored bytes, against the object's own key, so the object's R2 object-create event reconciles to the same figure and its eventual deletion releases it.

**A version is never replaced.** Every writer claims its number fresh: a revision from a counter that only rises, and a publish from its claim inside the batch that writes the version. A publish that lands after its resource's delete reads no number, since its number is read only from a live resource, so its version's NOT NULL refuses the write and the batch fails whole. No writer reaches a number a row already holds, whether or not an unpublish has removed the tombstoned publication's version rows. The alternative that lost was an upsert that moved the row to the new object: it turned that race into a silent overwrite of a published version, and the references it dropped were never released.

## Reading a version

`readSnapshotVersionContent` looks the row up by resource, channel and version, reconstructs the plaintext through the store, and parses it with the type's content schema. A version whose row is gone — evicted, or swept by an unpublish between the listing and the click — reads as no content, which the public read turns into the 404 page rather than an internal error. A row still standing over objects the sweep already deleted is the same absent version wearing a different mask, and answers the same way: the store raises `ObjectNotStoredError` for exactly that case, and nothing else, so the read can convert absence into a 404 without swallowing a truncated or mismatched object, which stays the internal error it is. The history listing is a query over the channel's rows, ordered by version; reason, summary and the taken-at clock are columns, so the listing never opens an object.

## Collection

```mermaid
flowchart TD
  released["Rows an eviction or an unpublish deleted"] --> named["Every hash they named — their own, and their base"]
  survivors["Every surviving row of the resource"] --> retained["Every hash those name, as own or as base"]
  named --> subtract{"Named by a survivor?"}
  retained --> subtract
  subtract -->|yes| keep["Keep — a delta decodes against it"]
  subtract -->|no| drop["Publish for deletion"]
```

An object survives while any row of the resource names it, as its own hash or as its base. `collectSnapshotObjects` answers that with one query over the resource's rows, which is what the base hash is denormalised onto the row for: without it, deciding whether a keyframe is still needed would mean reading every surviving delta's header. Because a delta is anchored to a keyframe that is itself a version, a keyframe is collectable only once its own row and every delta anchored to it are gone — eviction therefore sheds the oldest segment whole.

Eviction hands the deletion path the exact set of objects nothing references, rather than a version number computed a fixed distance behind the newest. An unpublish deletes the published channel's rows the same way. Files are not objects, so they are not collected here: the rows that name them are the reference rows of [content-addressed assets](../content-addressed-assets/design.md), and an eviction or an unpublish releases the files those rows named through that capability's one release.

## Key files

| File                                                                       | Role                                                                    |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `packages/keyframe-store/src/createKeyframeStore.ts`                       | the codec — dedupe, delta or keyframe, two-read reconstruction, collect |
| `packages/db-schema/src/schema/resource/resourceVersionsInResource.ts`     | the version row — hash, base, both sizes, reason, summary               |
| `apps/web/server/services/resource/snapshot/createSnapshotObjectStore.ts`  | the store's one contact with R2 — objects under `{id}/objects/`         |
| `apps/web/server/services/resource/snapshot/writeSnapshotVersion.ts`       | the revision take's write of a version, under the resource lock         |
| `apps/web/server/services/resource/snapshot/prepareSnapshotVersion.ts`     | the store write of a version, in either channel                         |
| `apps/web/server/services/resource/snapshot/getSnapshotVersionWrites.ts`   | the version and reference rows, written in one batch                    |
| `apps/web/server/services/resource/snapshot/readSnapshotAnchor.ts`         | the channel's anchor, derived from its rows                             |
| `apps/web/server/services/resource/snapshot/chargeSnapshotVersion.ts`      | the charge for the stored bytes, after the batch                        |
| `apps/web/server/services/resource/snapshot/readSnapshotVersionContent.ts` | reconstruct and parse one version                                       |
| `apps/web/server/services/resource/snapshot/collectSnapshotObjects.ts`     | what an eviction or unpublish may delete                                |
| `packages/db/src/services/resource/withResourceObjectLock.ts`              | the per-resource lease a write and a collection both hold               |
| `apps/web/server/services/resource/snapshot/takeResourceRevision.ts`       | where a revision is taken and the expired and the oldest evicted        |
| `apps/web/server/trpc/procedure/resource/createResourceProcedures.ts`      | where publishing, the public read and unpublishing are wired            |

## Notes

- Full-blob snapshots under `{id}/revisions/` and `{id}/published/` are not converted: a resource published before the store has to be published again to have history, and the objects stay charged until purge takes the prefix. A conversion would pay a full read of every snapshot for versions the ring buffer evicts within a session.
- Collection publishes the deletion of what it freed, and the publish is best-effort once the rows are gone: a publish that fails leaves the objects stored and charged until purge takes the prefix. That is a harsher term than the write-path orphan above, which was never charged in the first place — this one was live and billed, and nothing hands the charge back until purge clears the whole prefix. The order is deliberate — publishing first and then failing to delete the rows would free objects a surviving row still names, which is a version that cannot be read rather than bytes that cost. What is not built for it is an outbox of released hashes: that is a second write path and a sweep to drain it, for a failure the queue's own retries already make rare, and the same trade the ledger's charges settled ([storage quotas](../storage-quotas/design.md)).
- A write always encodes twice — standalone and against the anchor — because the promotion ratio compares the two. The two overlap on the threadpool, so the save path pays the slower of them rather than their sum: on a multi-megabyte document that is hundreds of milliseconds, where a full copy would be an upload of the same size; the committed bench beside `createKeyframeStore` is the record of what each shape costs, and the compression level is the one `@esposter/shared` fixes for every encoder a document passes through.
- A segment cannot outlive its keyframe's row. Eviction sheds rows by count and age and never looks at segments, and the anchor is the newest row whose base is empty. When the active keyframe's row falls past the ring or past the age bound while deltas written since still stand, the anchor query finds no row with an empty base: the next write starts a new keyframe, and the old one stays until its last delta is evicted. The age bound is the usual cause, a document edited slowly enough that its segment spans it; the ring is the cause for a document large enough, with edits small enough, that the budget would let a segment pass the ring's length. Either way a segment is capped at the ring's length and the age bound, so the keyframe comes earlier than the budget asked for, and the extra cost is bounded by one keyframe a ring's worth of versions or an age bound, whichever comes first. The anchor is not re-derived from the surviving deltas' base: that is a second rule beside the one the [version store](../../keyframe-store/version-store/design.md) contract states, for a saving the earlier keyframe barely costs.
- The same substrate also addresses assets by content, so a publish references them instead of cloning them ([content-addressed assets](../content-addressed-assets/design.md)). That addressing's correctness rests on a scan of content rather than on a column, so the files it releases are counted before any is deleted.
