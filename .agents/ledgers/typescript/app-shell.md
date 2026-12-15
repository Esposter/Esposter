# App Shell

| Unit | Notes |
| --- | --- |
| `apps/web/app/components/App`, `apps/web/app/components/Nuxt`, `apps/web/app/layouts`, `apps/web/app/App.vue` | Anime, Nuxt, Dataset, About, Login, content, Transition and the top level |
| `apps/web/app/pages` | post, user, calls, view, docs |
| `apps/web/app/models/achievement`, `apps/web/app/models/app`, `apps/web/app/models/auth`, `apps/web/app/models/cache`, `apps/web/app/models/clicker`, `apps/web/app/models/dashboard`, `apps/web/app/models/date`, `apps/web/app/models/desmos` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/models/editor`, `apps/web/app/models/emailEditor`, `apps/web/app/models/entity`, `apps/web/app/models/file`, `apps/web/app/models/genshin`, `apps/web/app/models/math`, `apps/web/app/models/notification` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/models/pageBuilder`, `apps/web/app/models/pagination`, `apps/web/app/models/pdf`, `apps/web/app/models/realtime`, `apps/web/app/models/richTextEditor`, `apps/web/app/models/router` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/models/trpc`, `apps/web/app/models/ui/dragReorder`, `apps/web/app/models/ui/palette`, `apps/web/app/models/ui/schemaForm` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/models/whiteboard` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/composables/shared` | the read and mutation primitives every other tree builds on |
| `apps/web/app/services/shared/applyIfUnchanged.ts`, `apps/web/app/services/shared/findButton.test.ts`, `apps/web/app/services/shared/parsePositiveInteger.test.ts`, `apps/web/app/services/shared/parsePositiveInteger.ts`, `apps/web/app/services/shared/stubResizeObserver.test.ts` | the services layer's own files, beside the overlay row below |
| `apps/web/app/services/shared/overlay` | the overlay the services layer holds beside the rows above, where an overlay migration is still landing |
| `apps/web/app/models/phaser` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/components/Message/RightSideBar`, `apps/web/app/components/Message/Layout.client.vue` | Anime, Nuxt, Dataset, About, Login, content, Transition and the top level |
| `apps/web/app/models/message/draftsAndSent`, `apps/web/app/models/message/emoji`, `apps/web/app/models/message/file`, `apps/web/app/models/message/filter`, `apps/web/app/models/message/member`, `apps/web/app/models/message/moderation` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/components/Transition` | Anime, Nuxt, Dataset, About, Login, content, Transition and the top level |
| `apps/web/app/models/resource/link`, `apps/web/app/models/resource/list`, `apps/web/app/models/resource/note`, `apps/web/app/models/resource/search` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/models/resource/survey`, `apps/web/app/models/resource/todoList` | file, entity, colors, trpc, post, pagination, pageBuilder, db, dataset, dashboard |
| `apps/web/app/components/PageBuilder/Email`, `apps/web/app/components/PageBuilder/EmptyPage.test.ts`, `apps/web/app/components/PageBuilder/EmptyPage.vue`, `apps/web/app/components/PageBuilder/FilePicker`, `apps/web/app/components/PageBuilder/Layers.test.ts`, `apps/web/app/components/PageBuilder/Layers.vue`, `apps/web/app/components/PageBuilder/MediaField.test.ts`, `apps/web/app/components/PageBuilder/MediaField.vue`, `apps/web/app/components/PageBuilder/MergeFieldList.vue`, `apps/web/app/components/PageBuilder/Palette.test.ts`, `apps/web/app/components/PageBuilder/Palette.vue`, `apps/web/app/components/PageBuilder/StylePanel`, `apps/web/app/components/PageBuilder/ThemePanel` | Anime, Nuxt, Dataset, About, Login, content, Transition and the top level |
| `apps/web/app/components/Pdf` | Anime, Nuxt, Dataset, About, Login, content, Transition and the top level |
| `apps/web/app/components/index.test.ts` | Anime, Nuxt, Dataset, About, Login, content, Transition and the top level |

Notes on a tree several units share:

- `apps/web/app/composables/achievement`, `app/composables/app`, `app/composables/auth`, `app/composables/dataset`, `app/composables/desmos`, `app/composables/editor`, `app/composables/emailEditor`, `app/composables/genshin`: achievement, dataset, desmos, emailEditor, pageBuilder, phaser, storage
- `apps/web/app/components/About`, `app/components/Anime`, `app/components/Dataset`, `app/components/Editor`, `app/components/Genshin`, `app/components/Login`: Anime, Nuxt, Dataset, About, Login, content, Transition and the top level
- `apps/web/app/components/PageBuilder` — `Bar.vue`, `Canvas`, `ContentPanel.test.ts`, `ContentPanel.vue`, `Editor.test.ts`, `Editor.vue`: Anime, Nuxt, Dataset, About, Login, content, Transition and the top level
