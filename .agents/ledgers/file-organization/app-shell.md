# App Shell

| Unit | Notes |
| --- | --- |
| `apps/web/app/store` | a store's file is named for its domain, so the filename never matches its `use*Store` export |
| `apps/web/app/composables/useAutoSearch.test.ts`, `apps/web/app/composables/useAutoSearch.ts`, `apps/web/app/composables/useConfirmBeforeNavigation.ts`, `apps/web/app/composables/useCountdown.ts`, `apps/web/app/composables/useCursorSearcher.test.ts`, `apps/web/app/composables/useCursorSearcher.ts`, `apps/web/app/composables/useDocumentPictureInPicture.test.ts`, `apps/web/app/composables/useDocumentPictureInPicture.ts`, `apps/web/app/composables/useLogoImageUrl.ts`, `apps/web/app/composables/useMediaRecorder.ts`, `apps/web/app/composables/usePushSubscription.test.ts`, `apps/web/app/composables/usePushSubscription.ts`, `apps/web/app/composables/useReadData.test.ts`, `apps/web/app/composables/useReadData.ts`, `apps/web/app/composables/useSingletonDialog.test.ts`, `apps/web/app/composables/useSingletonDialog.ts`, `apps/web/app/composables/useSound.ts`, `apps/web/app/composables/useVisibleSectionIds.ts` |
| `apps/web/app/services/onClickExceptDrag.ts`, `apps/web/app/services/onClickExceptDrag.test.ts` |
| `apps/web/app/services/data/pagination/cursor/useCursorPaginationOperationData.ts`, `apps/web/app/services/data/pagination/cursor/useCursorPaginationOperationData.test.ts` |
| `apps/web/app/services/resource/autosave/watchAutosave.ts`, `apps/web/app/services/resource/autosave/watchAutosave.test.ts` |
| `apps/web/app/services/shared/getOnlineSubscribableContext.ts` |
| `apps/web/app/services/resource/CreatableResourceType.ts` |
| `apps/web/app/services/ui/ResolvedThemeMode.ts` |
| `apps/web/app/util/array`, `apps/web/app/util/console`, `apps/web/app/util/device`, `apps/web/app/util/dom`, `apps/web/app/util/file`, `apps/web/app/util/math`, `apps/web/app/util/router` | a type-only third-party import is the `util/types` escape, not a `services/` move |
| `apps/web/app/util/text`, `apps/web/app/util/types`, `apps/web/app/util/vue` | a type-only third-party import is the `util/types` escape, not a `services/` move |
| `apps/web/app/types` | ambient `.d.ts` only |
| `apps/web/app/util/date` | a type-only third-party import is the `util/types` escape, not a `services/` move |
| `apps/web/app/components/index.test.ts` | `App`, `Dashboard`, `RichTextEditor`, `Achievement`, the single-file folders |

Notes on a tree several units share:

- `apps/web/app/services` — the rest: a file is named for its export, and a second map is a second file
- `apps/web/app/models` — the rest: the resolver class hierarchies stay models, like the sheet commands
- `apps/web/app/pages`, `app/layouts`, `app/middleware`, `app/plugins`: a route file's name is the router's, and a layout's name is the `NuxtLayout` key
