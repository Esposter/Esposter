# Styling

What a component looks like rather than how it is composed: attributify props over `class`, theme primitives over bespoke values, the type set, `rem` over `px`, no hardcoded layout dimensions, the library's buttons and the shared shells, and occasional commands in one overflow menu.

| Unit | Notes |
| --- | --- |
| `apps/web/app/components/App`, `apps/web/app/components/Nuxt`, `apps/web/app/layouts`, `apps/web/app/App.vue` | the chrome |
| `apps/web/app/components/Message/Model/Room/Create`, `apps/web/app/components/Message/Model/Room/DirectMessage`, `apps/web/app/components/Message/Model/Room/Emoji`, `apps/web/app/components/Message/Model/Room/Invite`, `apps/web/app/components/Message/Model/Room/List`, `apps/web/app/components/Message/Model/Room/Role`, `apps/web/app/components/Message/Model/Room/Settings/LeftSideBar`, `apps/web/app/components/Message/Model/Room/Settings/Type/Attachments`, `apps/web/app/components/Message/Model/Room/Settings/Type/AuditLog`, `apps/web/app/components/Message/Model/Room/Settings/Type/Bans`, `apps/web/app/components/Message/Model/Room/Settings/Type/Emoji` | the settings panels that own a list and an editor |
| `apps/web/app/components/Message/Model/Room/Settings/Type/Invite`, `apps/web/app/components/Message/Model/Room/Settings/Type/Member`, `apps/web/app/components/Message/Model/Room/Settings/Type/Overview`, `apps/web/app/components/Message/Model/Room/Settings/Type/Profile`, `apps/web/app/components/Message/Model/Room/Settings/Type/Role`, `apps/web/app/components/Message/Model/Room/Settings/Type/Webhook` | the settings panels that own a list and an editor |
| `apps/web/app/components/Message/Model/Room/Settings/Type/WordFilter`, `apps/web/app/components/Message/Model/Room/Settings/Type/DetailPlaceholder.vue` | `Overview`, `Profile`, `AuditLog`, `WordFilter`, `Bans`, `Invite`, `Attachments` |
| `apps/web/app/components/Message/Model/Room/Settings` | the dialog, its sidebar and the shared field |
| `apps/web/app/components/Message/Model/Room` | `Create`, `DirectMessage`, `Emoji`, `Invite`, `List`, `Role` and the loose dialogs |
| `apps/web/app/components/Message/Model/User` | plus `Member`, `Status`, `RoomCategory`, `Settings`, `FileRenderer` |
| `apps/web/app/components/Message/Content/Call` | `Audio`, `Camera`, `Video`, `ScreenShare`, `VirtualBackground`, `Device`, `Pip`; `Control`, `Panel`, `Participant`, `JoinNotice`, `PreJoin`; the loose cards, forms and buttons |
| `apps/web/app/components/Message/Content` | `Header` and the room chrome |
| `apps/web/app/components/Message/DraftsAndSent` | the three tabs and the schedule dialog |
| `apps/web/app/components/Message/RightSideBar`, `apps/web/app/components/Message/Layout.client.vue` | the member list, followed threads and search |
| `apps/web/app/components/Message/LeftSideBar` | the friend lists and the room column |
| `apps/web/app/components/Message/Friends` | the friend lists and the room column |
| `apps/web/app/components/Login` | the chrome |
| `apps/web/app/components/Transition` | the chrome |
| `apps/web/app/components/Resource/Blade`, `apps/web/app/components/Resource/Explorer`, `apps/web/app/components/Resource/Overview.vue` | `Survey`, `TodoList`, `Note`, `Program`, `Webpage`, `Email`, `Blueprint`; `Home`, `Search`, `Explorer`, `RecycleBin`, `Dashboard`; `Blade`, `Create`, `VersionHistory` and the loose dialogs |
| `apps/web/app/components/Resource/Sheet/Column`, `apps/web/app/components/Resource/Sheet/EditDialog`, `apps/web/app/components/Resource/Sheet/ExportDialog`, `apps/web/app/components/Resource/Sheet/FindReplace` | the sheet editor's own chrome |
| `apps/web/app/components/Resource/Sheet/Row`, `apps/web/app/components/Resource/Sheet/Toolbar` | the sheet editor's own chrome |
| `apps/web/app/components/Resource/Sheet` | the sheet editor's own chrome |
| `apps/web/app/components/Resource` | `Survey`, `TodoList`, `Note`, `Program`, `Webpage`, `Email`, `Blueprint`; `Home`, `Search`, `Explorer`, `RecycleBin`, `Dashboard`; `Blade`, `Create`, `VersionHistory` and the loose dialogs |
| `apps/web/app/components/Styled` | the shared shells |

Notes on a tree several units share:

- `apps/web/app/components/Message/Model/Message`: the densest surface; the message row and its variants
- `apps/web/app/components/Dungeons`: no DOM at all — every template is Phaser game objects
- `apps/web/app/pages`, `app/layouts`: page-level layout; region sizing and the sidebar/panel rules

## Exclusions

- Component granularity, extraction and page composition — `vue-components`, over the same files. Different owning skills, so the split is deliberate.
- Placement and reachability — `ux`, likewise.
- `app/components/Dungeons` canvas internals: Phaser draw calls are not DOM styling. Only the Vue chrome around them is in scope.
- The files that keep `px` — the vendored ApexCharts sample SVGs — are the exclusion list of
  `apps/web/app/templates.test.ts`, which is the enforcer for that rule.
- A length a third-party API owns rather than CSS: `useDocumentPictureInPicture`'s window box, Phaser's scale. The
  dimension recipes report both every run and none of them is a finding —
  the unit there is the library's, which is the `px` rule's own stated exception.

## Find recipe

Everything a program can decide about a template is `apps/web/app/templates.test.ts` and the UnoCSS blocklist
(below). What is left to read is where `class` stands in for an attribute, and the survivors should be scoped
refs, dynamic bindings or third-party selectors:

```bash
grep -rn 'class="' --include=*.vue apps/web/app/components
```

A bar that wraps is a question the templates test cannot answer, so the wrap is read by hand:

```bash
rg -n 'flex-wrap' apps/web/app/components apps/web/app/pages apps/web/app/layouts -g '*.vue'
```

Each hit is a question: a bar that pushes a group apart (`grow`, `flex-1`, `justify-between`) or holds a full command set takes no wrap, since its leading content yields and the occasional commands wait in an overflow menu (the `responsive` skill). A list of chips, tags, swatches or pills wraps by design, and so does a form row of fields.
