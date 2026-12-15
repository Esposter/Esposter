# Shared

| Unit | Notes |
| --- | --- |
| `apps/web/shared/models/resource/sheet` | datasource, csv, json, xlsx |
| `apps/web/app/components/Styled` | EmojiPicker, EditFormDialog, Navigation, Clipboard, Tooltip |
| `apps/web/shared/models/resource/CapabilityResourceType.ts`, `apps/web/shared/models/resource/FileAssetsResourceType.ts`, `apps/web/shared/models/resource/LinkedResource.ts`, `apps/web/shared/models/resource/PublishableResourceType.ts`, `apps/web/shared/models/resource/PublishedResourceContent.ts`, `apps/web/shared/models/resource/ReadCritiqueResult.ts`, `apps/web/shared/models/resource/ReadResourceContentResult.ts`, `apps/web/shared/models/resource/ReadResourceContentSchemaResult.ts`, `apps/web/shared/models/resource/ResourceAssetPath.ts`, `apps/web/shared/models/resource/ResourceBinSortName.ts`, `apps/web/shared/models/resource/ResourceCapabilities.ts`, `apps/web/shared/models/resource/ResourceContent.ts`, `apps/web/shared/models/resource/ResourceDefinition.ts`, `apps/web/shared/models/resource/ResourceListItemWithFavorite.ts`, `apps/web/shared/models/resource/ResourceFile.ts`, `apps/web/shared/models/resource/ResourceFilePresignedUrlEntity.ts`, `apps/web/shared/models/resource/ResourceListItem.ts`, `apps/web/shared/models/resource/ResourceListPage.ts`, `apps/web/shared/models/resource/ResourceListSortKey.ts`, `apps/web/shared/models/resource/ResourceListSortName.ts`, `apps/web/shared/models/resource/ResourceReferences.ts`, `apps/web/shared/models/resource/ResourceSortName.ts`, `apps/web/shared/models/resource/ResourceTagCount.ts`, `apps/web/shared/models/resource/ResourceTypeCount.ts`, `apps/web/shared/models/resource/ResourceWithState.ts`, `apps/web/shared/models/resource/SnapshotChannelDefinition.ts`, `apps/web/shared/models/resource/RestoreSnapshotVersionResult.ts`, `apps/web/shared/models/resource/SnapshotVersion.ts`, `apps/web/shared/models/resource/UpdateResourceContentResult.ts` | survey, program, blueprint, todoList, note |
| `apps/web/shared/models/dungeons/attack`, `apps/web/shared/models/dungeons/data`, `apps/web/shared/models/dungeons/item`, `apps/web/shared/models/dungeons/keys` | item, monster, attack and the top level |
| `apps/web/shared/models/dungeons/monster` | item, monster, attack and the top level |

Notes on a tree several units share:

- `apps/web/shared/models/db` — the small trees: roomCategory, userToRoom, notification, friend, blueprint, userSettings, session, achievement
- `apps/web/shared/models` — the one-model trees: trpc, room, auth, webpageEditor, storage, notification, pageBuilder, file, environment, emailEditor, content, compiler
