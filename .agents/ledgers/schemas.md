# Schemas

Zod and Drizzle together, because a table, its select schema and the input schema over it are one shape read in one pass: interface-first with `satisfies z.ZodType<T>`, `.shape` spread over `.extend()`, one interface and one schema per file, bare column builders, and every table and `pgEnum` registered.

| Unit | Notes |
| --- | --- |
| `packages/db-schema/src` | the `*InMessage` family; the twin `friends`/`friendRequests` blocks stay, and the `drizzle` skill says why |
| `packages/db-schema/src/generated` | a `r.many` key is the child table's own name; an `r.one` off a role column is the role |
| `apps/web/shared/models/db/message/CreateMessageInput.test.ts`, `apps/web/shared/models/db/message/CreateMessageInput.ts`, `apps/web/shared/models/db/message/DeleteFileInput.ts`, `apps/web/shared/models/db/message/DeleteLinkPreviewResponseInput.ts`, `apps/web/shared/models/db/message/DeleteMessageInput.ts`, `apps/web/shared/models/db/message/DeleteUploadFilesInput.ts`, `apps/web/shared/models/db/message/FollowThreadInput.ts`, `apps/web/shared/models/db/message/ForwardMessageInput.ts`, `apps/web/shared/models/db/message/GenerateDownloadFilePresignedUrlsInput.test.ts`, `apps/web/shared/models/db/message/GenerateDownloadFilePresignedUrlsInput.ts`, `apps/web/shared/models/db/message/GenerateDownloadThumbnailPresignedUrlsInput.ts`, `apps/web/shared/models/db/message/GenerateUploadFilePresignedUrlEntitiesInput.ts`, `apps/web/shared/models/db/message/MessageIdentityInput.ts`, `apps/web/shared/models/db/message/PinMessageInput.ts`, `apps/web/shared/models/db/message/ReadMessagesAroundInput.ts`, `apps/web/shared/models/db/message/ReadMessagesByIdsInput.ts`, `apps/web/shared/models/db/message/ReadMessagesInput.ts`, `apps/web/shared/models/db/message/ReadMySentMessagesInput.ts`, `apps/web/shared/models/db/message/ReadMySentMessagesResult.ts`, `apps/web/shared/models/db/message/ReadThreadInput.ts`, `apps/web/shared/models/db/message/SearchMessagesInput.test.ts`, `apps/web/shared/models/db/message/SearchMessagesInput.ts`, `apps/web/shared/models/db/message/SearchMessagesResult.ts`, `apps/web/shared/models/db/message/SentMessageWithRoom.ts`, `apps/web/shared/models/db/message/ThreadIdentityInput.ts`, `apps/web/shared/models/db/message/UnfollowThreadInput.ts`, `apps/web/shared/models/db/message/UnpinMessageInput.ts`, `apps/web/shared/models/db/message/UpdateMessageInput.ts`, `apps/web/shared/models/db/message/VotePollInput.ts`, `apps/web/shared/models/db/message/ZonedCreateMessageInput.ts` | every input is composed by `.pick`/`.shape` spread, so a derived type alias is sanctioned |
| `apps/web/shared/models/db/message/scheduledMessageJob` | every input is composed by `.pick`/`.shape` spread, so a derived type alias is sanctioned |
| `apps/web/shared/models/db` | every input is composed by `.pick`/`.shape` spread, so a derived type alias is sanctioned |
| `apps/web/shared/models/resource/CapabilityResourceType.ts`, `apps/web/shared/models/resource/FileAssetsResourceType.ts`, `apps/web/shared/models/resource/LinkedResource.ts`, `apps/web/shared/models/resource/PublishableResourceType.ts`, `apps/web/shared/models/resource/PublishedResourceContent.ts`, `apps/web/shared/models/resource/ReadCritiqueResult.ts`, `apps/web/shared/models/resource/ReadResourceContentResult.ts`, `apps/web/shared/models/resource/ReadResourceContentSchemaResult.ts`, `apps/web/shared/models/resource/ResourceAssetPath.ts`, `apps/web/shared/models/resource/ResourceBinSortName.ts`, `apps/web/shared/models/resource/ResourceCapabilities.ts`, `apps/web/shared/models/resource/ResourceContent.ts`, `apps/web/shared/models/resource/ResourceDefinition.ts`, `apps/web/shared/models/resource/ResourceListItemWithFavorite.ts`, `apps/web/shared/models/resource/ResourceFile.ts`, `apps/web/shared/models/resource/ResourceFilePresignedUrlEntity.ts`, `apps/web/shared/models/resource/ResourceListItem.ts`, `apps/web/shared/models/resource/ResourceListPage.ts`, `apps/web/shared/models/resource/ResourceListSortKey.ts`, `apps/web/shared/models/resource/ResourceListSortName.ts`, `apps/web/shared/models/resource/ResourceReferences.ts`, `apps/web/shared/models/resource/ResourceSortName.ts`, `apps/web/shared/models/resource/ResourceTagCount.ts`, `apps/web/shared/models/resource/ResourceTypeCount.ts`, `apps/web/shared/models/resource/ResourceWithState.ts`, `apps/web/shared/models/resource/SnapshotChannelDefinition.ts`, `apps/web/shared/models/resource/RestoreSnapshotVersionResult.ts`, `apps/web/shared/models/resource/SnapshotVersion.ts`, `apps/web/shared/models/resource/UpdateResourceContentResult.ts` | the per-type content shapes and the capability types |

Notes on a tree several units share:

- `apps/web/shared/models/db` — the room family: `room`, `roomCategory`, `roomEmoji`, `role`, `moderation`, `webhook`
- `apps/web/shared/models/db` — the rest: `blueprint`, `friend`, `notification`, `post`, `searchHistory`, `user`, `userSettings`, `userToRoom`
- `apps/web/shared/models/resource/sheet`: the split transformation's form defaults stay on the shared schema — `zod` says why
- `apps/web/app/models`, `app/services/*` form schemas: the schema-form ones carry extra rules
- `packages/db`, `packages/db-mock`: neither declares a table or a zod schema; the mock's snapshot is generated
- `packages/shared`, `packages/parse-tmx`: `parse-tmx` depends on zod nowhere

## Exclusions

- `snapshot.json` and generated `migration.sql` — machine state; a fixup is a `drizzle` task, not a sweep finding.
  An applied migration is history rather than a source of names: a schema rename is swept here and emits a new
  forward migration, never an edit to the old file.
- Column casing — `drizzle`'s `pgTable` wrapper applies it, so there is nothing to carry. The **words** in a
  column, table or value-set member name are the `naming` ledger's.

## Find recipe

```bash
# schema-first derivation, which interface-first replaces
grep -rn 'z\.infer<typeof' --include=*.ts apps/web/app apps/web/server apps/web/shared packages/*/src
# .extend() where a .shape spread is the rule. Deliberately unanchored: a receiver pattern misses a stored
# `schema.extend(` and any chain whose `.extend(` starts on the next line. It is dominated by Tiptap's
# `Node.extend({})` — an unrelated API sharing the method name — so the hits are read, not counted
grep -rn '\.extend(' --include=*.ts apps/web/app apps/web/server apps/web/shared packages/*/src
# a discriminated union, each of which must carry a trailing satisfies
grep -rn -A 40 'z\.discriminatedUnion(' --include=*.ts apps/web/app apps/web/shared packages/*/src
```
