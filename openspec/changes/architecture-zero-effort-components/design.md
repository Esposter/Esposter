# Zero-Effort Components

A shared component or a headless package takes what differs between its consumers and reads the rest from the declaration or the provider that already holds it, so a consumer declares its case once and the wiring around it is no longer written by hand.

## How it works

Each phase runs the same loop. The component or package gets one declaration or provider that holds what its consumers repeat. Its consumers are redesigned to declare only what differs. Any consumer that still wires something by hand records that awkwardness in the phase, and the component takes it, as a default, a provided value or an optional field. The old prop, map or binding is deleted in the same phase, so no repetition survives beside its replacement.

```mermaid
flowchart TD
  DECL["one declaration or provider the component reads"] --> CONSUMERS["consumers declare only what differs"]
  CONSUMERS --> AWK{"does a consumer still wire something by hand?"}
  AWK -->|"yes: the awkwardness is recorded in the phase"| FEED["the component takes it as a default, a provided value or an optional field"]
  FEED --> DECL
  AWK -->|"no"| DELETE["the old prop, map or binding is deleted in the same change"]
```

Phases are ordered smallest high-value first, and each ships alone. The write-once standard ([write once](../../specs/architecture/write-once/design.md)) is the reason a new case should cost one declaration: a map that every new case must join is the registry its red flags name.

## Survey of consumers

Counts are non-test files that import each headless package, read with ripgrep when this design was written. They are magnitudes for deciding where to look, not a measure of any one candidate.

| Package                      | Consumers                                                     | What the survey found                                                                                        |
| :--------------------------- | :------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------- |
| `vue-block-editor-headless`  | the largest set, several hundred files                        | not broken down by directory in this pass; no candidate carried (see Not carried)                            |
| `vue-survey-engine-headless` | 49 app components                                             | candidate 1, the node kinds in five maps                                                                     |
| `vue-editor-layout-headless` | about 20 files, five of them the editors that mount the shell | candidate 2, the editor shell's props and context                                                            |
| `vue-grid-layout-headless`   | about 17 files, the dashboard's components and its stores     | candidate 3, the grid options passed down five components                                                    |
| `vue-pdfjs-headless`         | 12 files, seven of them the viewer's parts                    | candidate 4, the viewer's state passed as a prop to seven parts                                              |
| `vue-phaserjs`               | 137 files, the Dungeons game                                  | the scene objects are already declarative (`Image` takes a `configuration`); only candidate 5 repeats        |
| `genshin-interface`          | 281 files, most of them in `genshin-world`                    | not carried: its top names are `GameScreen` and `GameButton`, but the wiring those files repeat was not read |
| `vue-canvas-frame-headless`  | two files, one component                                      | dropped: one consumer component, and the composable beside it uses only `getFrameScale`                      |
| `vue-threejs-headless`       | no consumer                                                   | not a candidate, and not dead: the scene change wires it, since its pilot builds on it                       |

## Candidates, ranked

Ranked by lines removed per risk. The line counts are estimates from the call sites read; each phase records the measured net count of the files it touched.

| #   | Candidate                                           | Phase | Lines removed (estimate)                     | Risk          |
| :-- | :-------------------------------------------------- | :---- | :------------------------------------------- | :------------ |
| 1   | Survey node kinds declared once                     | 1     | none: stopped at measurement, see its record | low           |
| 2   | Editor shell takes one declaration per editor       | 2     | about 15 to 25, net of the new declarations  | low to medium |
| 3   | Dashboard grid reads its options from the dashboard | 3     | about 10 to 15                               | low to medium |
| 4   | PDF viewer parts read the viewer that provides them | none  | about 20 consumer lines, net near zero       | medium        |
| 5   | Tween on a changing value                           | none  | about 8                                      | low           |

### 1. Survey node kinds declared once (phase 1)

**The repetition.** Five maps in `apps/web/app/services/resource/survey` are keyed by the survey node kind: the icon of each kind, its field component, its extras component for the few kinds that have one, and the image extras, which two files share. A new kind is an entry in each. Five app files read them: the survey field index, the creator's canvas and properties, and the kind-list and palette helpers. This is the registry a new case must remember to join.

**Before**, one kind across three maps:

```ts
// SurveyNodeTypeIconMap.ts
[SurveyNodeType.Boolean]: UiIconMeaning.Selected,
// SurveyFieldComponentMap.ts
[SurveyNodeType.Boolean]: defineAsyncComponent(() => import("#src/components/Resource/Survey/Field/Boolean.vue")),
```

**After**, one declaration per kind in a `SurveyNodeViewMap`, which the five consumers read:

```ts
[SurveyNodeType.Boolean]: {
  field: defineAsyncComponent(() => import("#src/components/Resource/Survey/Field/Boolean.vue")),
  icon: UiIconMeaning.Selected,
},
```

**Consumer redesign and feedback.** A kind that draws no field, such as a page or a panel, has no field component, and the field map is typed over the question nodes alone. The awkwardness is that the consumers read a missing field as a second lookup. The feedback is that `field` and `extras` are optional fields of the declaration, read once per kind, so a consumer asks the entry for what it draws rather than keying a second map. The field map's completeness is already held by the typecheck, so this candidate's gain is one list to read and one entry to add, not a new guarantee.

**Risk and proof.** Low: no visible change, since every kind draws the same components. Proof: the two scenarios of phase 1, the survey field and creator suites, and the removal of the five old names.

**Why not in the package.** The icons and components are the app's, so the view map stays in the app. `vue-survey-engine-headless` keeps its own `SurveyNodeDefinitionMap` for the engine's kinds, and importing the app's components from a headless package would break its rule.

**Phase 1 record: stopped at measurement, nothing built.** The merged map was drafted to measure it, and it would not remove lines and it weakens a check the maps hold.

- **Lines.** Before: the five maps are 116 lines (`SurveyNodeTypeIconMap.ts` 27, `SurveyFieldComponentMap.ts` 41, `SurveyNodeExtrasComponentMap.ts` 32, `SurveyImageExtras.ts` 10, `SurveyImageExtrasKeyMap.ts` 6). After: the drafted `SurveyNodeViewMap.ts` is 108 lines and its `SurveyNodeView.ts` type is 12, 120 in all, a net of +4 before the consumers. Each of the 21 kinds takes an opening and a closing brace line, 42 lines, which the five file headers do not pay back. Keeping the type inline in the map still leaves it above 116.
- **Consumers.** Five app files, not the ten this design first counted: `Creator/Canvas/Index.vue`, `Creator/Properties.vue`, `Field/Index.vue`, `getSurveyKindItems.ts` and `getSurveyPaletteGroups.ts`. The canvas, the kind items and the palette each read `.icon` where a map was indexed, the same line count. Properties answers its three lookups from one view and saves two import lines, its best case, so the phase nets at least +2.
- **What each consumer found awkward.** `Field/Index.vue`: `field` is optional on the view, so the `:is` binding takes `Component | undefined` and needs a guard. The `Record` over question kinds that `SurveyFieldComponentMap` holds is what makes every question kind carry a field, and the optional key loses it. Properties keeps its three `?? []` fallbacks. The canvas, the kind items and the palette found nothing awkward.
- **Mistake hidden.** The merged map hides none. Its `satisfies Record<SurveyNodeType, SurveyNodeView>` keeps the icon's completeness, which the icon map held, and loses the field's, which the field map held. Extras and image extras are optional in the maps and in the view alike.
- **Red.** The two scenario tests in `SurveyNodeViewMap.test.ts` were written first and failed on the missing module (`Missing "#src/services/resource/survey/SurveyNodeViewMap" specifier`), so no test body ran. They are not committed.
- **Decision.** Phase 1 is not built. As written its gain is one place to read and one entry to add per kind, and the typecheck already gives icon and field completeness across the five maps. The phase is either dropped or reshaped by its owner, and the five maps stay as they are.

### 2. Editor shell takes one declaration per editor (phase 2)

**The repetition.** Five editors each pass the same group of props to `apps/web/app/components/Editor/Shell.vue`: the editor type, the layout, the panel and region name maps and the registry. Each also builds a four-field context, `mode`, `selectionCount`, `selectionKind` and `tool`, in its own component or service. The dashboard and the whiteboard pass one name map twice, as both their panel and region names.

**Before**, the dashboard editor:

```vue
<EditorShell
  :context
  :editor-type="EditorType.Dashboard"
  :layout="DashboardLayout"
  :panel-name-map="DashboardEditorRegionNameMap"
  :region-name-map="DashboardEditorRegionNameMap"
  :registry="DashboardEditorRegistry"
>
```

**After**, one declaration per editor, beside its layout, and the shell takes it with the context:

```vue
<EditorShell :context :definition="DashboardEditor">
```

**Consumer redesign and feedback.** The awkwardness is the page builder's registry: it is built inside its component because its content closes over the open resource. So the page builder's declaration cannot sit beside its layout as the others do, and phase 2 decides whether the declaration becomes a function of the resource id, called in the component. The context stays in each editor, since what the selection is differs per editor: a node, a visual, a set of element ids, or a survey pointer. Four of the editors have no mode or tool, and they keep the empty strings the shared shape already uses for absent values. No package type changes.

**Risk and proof.** Low to medium: the shell's props are typed, and the registry move is the only real change. Proof: the two scenarios of phase 2, the five editor suites (`apps/web/app/components/PageBuilder/Editor.test.ts`, `apps/web/app/components/Resource/Email/Editor.test.ts`, `apps/web/app/components/Resource/Dashboard/Editor.test.ts`, `apps/web/app/components/Resource/Whiteboard/Editor/Index.test.ts` and `apps/web/app/components/Resource/Survey/Creator/Shell.test.ts`), and one driven-browser look at each editor before and after, since the shell is what every editor's layout is drawn in.

### 3. Dashboard grid reads its options from the dashboard (phase 3)

**The repetition.** The collision mode and the compact type are declared as props in five dashboard components and passed down: the dashboard index, the grid index, the visual index, the group and the preview container. The editor content binds the dashboard's compact type at two sites.

**After.** The grid components read the two options from the dashboard that holds them. Phase 3 first records whether the preview container draws the open dashboard or another one. If it draws another, the options come from its data, and the awkwardness is that a preview needs the options as a prop only where it is not the open dashboard. That finding is fed back into the grid's API, not into the editor.

**Risk and proof.** Low to medium, since the grid's behaviour is unchanged and only its source of the options moves. Proof: the two scenarios of phase 3, the dashboard suites (`apps/web/app/components/Dashboard/Index.test.ts`, `apps/web/app/components/Dashboard/Grid/Index.test.ts`, `apps/web/app/components/Dashboard/Visual/Index.test.ts`, `apps/web/app/components/Dashboard/Visual/Group.test.ts` and `apps/web/app/components/Dashboard/Visual/Preview/Container.test.ts`).

**Phase record (stopped, not built).** Measured before any edit: the seven files the chain runs through hold 559 lines, and 31 of them name a collision or compact type. The preview container draws the open dashboard, so on its own it could read the dashboard store. The grid, the visual index and the group are also rendered by the published view (`apps/web/app/components/Resource/Dashboard/View.vue`), which holds its dashboard in its own instance, and the store holds only the open resource. No link in the chain is editor-only, so the props can go only if the published page reads its options from a store too. That takes one of three routes: writing the published dashboard into the editor's store, a second writer of the open resource's state; provide and inject, which the `vue` skill refuses; or keeping the props on the published path, the dual read the `no-compatibility-debt` rule refuses. By estimate the removal is about 22 lines, and the first route's bridge adds 10 to 15, a net of 7 to 12 lines, bought with the same trade of lines for state read from elsewhere that the PDF phase was dropped for. Nothing was changed, so the count after is 559 too, and tasks 3.1 to 3.3 stay open until the owner chooses between the bridge and dropping the phase.

### 4. PDF viewer parts read the viewer they sit in (rejected)

**Rejected.** Injecting the viewer's state would remove about 20 consumer lines and add provide and inject plumbing to the package and the viewer, so the net gain is near zero. It swaps the explicit props each part reads one level from its parent for state it reads from an ancestor it cannot see in its template, so it takes no mistake away. The seven parts keep their props, and the sidebar keeps its page-scoped object.

### 5. Tween on a changing value (not phased)

Two files tween a value that changes: the dungeons bar component keeps a tween reference, a watcher and a `useTween` call, and the monster-death animation service calls `useTween` directly. The repetition is about eight lines, below what a phase is worth, so it waits for a third consumer.

## Phases

1. **Survey node kinds** (candidate 1). Probes first: the two tests fail on the five maps. Then the view map and the ten consumers, then the deletion of the five maps and the sweep of their names.
2. **Editor shell declaration** (candidate 2). The shell tests fail on the current props. Then one declaration per editor and the five editors move, with the page builder's registry decided in the phase. Then the removed props are deleted.
3. **Dashboard grid options** (candidate 3). The two tests fail on the prop chain. Then the grid reads from the dashboard, the preview case is recorded, and the props are deleted.

Each phase's tasks each name the test written first, and the scenario that test carries is quoted in the phase's first task.

## Decisions

- **Phases in one change, not a program.** The change's open tasks stay within the task limit the proposal rule sets. Rejected: a program of one change per phase, which would split one pattern across folders that each restate it.
- **Consumer redesign in the phase that changes the component.** Rejected: a call-for-call swap in a later sweep, which leaves the component with the old and the new shape at once, and the no-compatibility-debt rule refuses that.
- **The survey view map in the app, not the engine.** Rejected: moving it into `vue-survey-engine-headless`, which would make a headless package import the app's icons and components.
- **The editor declaration beside its layout, with the registry where it is built.** Rejected: moving every registry into `vue-editor-layout-headless`, which would make a headless package import the app's components.
- **The context stays in each editor.** Rejected: a shell-computed context, since the selection an editor reports differs in kind, and a shell that knew all of them would be the editors' logic in one place.

## Not carried

- **`vue-block-editor-headless`.** It has the largest consumer set, and this pass did not break it down by directory, so no candidate from it is carried. The first task of a later survey breaks it down before anything is phased.
- **`genshin-interface`.** Its top imports are the screen and the button, and the wiring those files repeat was not read. It needs its own survey, not a candidate here.
- **Form dialogs.** The edit dialog is already one shared component, and the three create-dialog buttons differ by title and schema.
- **`AppDrawerButton`.** Six pages place it with their own label and icon, which is already declarative.
- **`vue-phaserjs` beyond candidate 5.** The scene objects take a `configuration`, which is the declarative form.
- **`architecture-scene-components`.** Excluded, and named here as the first instance of this pattern: its scene pieces declare their object once, and a provider attaches it.

## Notes

- The line counts are estimates until each phase measures its net count. A phase that removes fewer lines than estimated still ships if its consumers are simpler, and the phase records the number.
- Each phase's feedback is written into its own phase record, so the record shows which awkwardness changed which component.

## Key files

| File                                                                    | Role                                                                               |
| :---------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `apps/web/app/services/resource/survey/SurveyNodeTypeIconMap.ts`        | the icon per kind, merged into the view map in phase 1                             |
| `apps/web/app/services/resource/survey/SurveyFieldComponentMap.ts`      | the field component per kind, merged into the view map in phase 1                  |
| `apps/web/app/services/resource/survey/SurveyNodeExtrasComponentMap.ts` | the extras component of the kinds that have one, merged in phase 1                 |
| `apps/web/app/services/resource/survey/SurveyImageExtras.ts`            | the image extras, merged in phase 1                                                |
| `apps/web/app/services/resource/survey/SurveyImageExtrasKeyMap.ts`      | the image extras keys, merged in phase 1                                           |
| `apps/web/app/services/resource/survey/getSurveyKindItems.ts`           | a consumer of the kind maps, reading the view map in phase 1                       |
| `apps/web/app/services/resource/survey/getSurveyPaletteGroups.ts`       | a consumer of the kind maps, reading the view map in phase 1                       |
| `apps/web/app/components/Resource/Survey/Field/Index.vue`               | a consumer of the field map, reading the view map in phase 1                       |
| `apps/web/app/components/Resource/Survey/Creator/Canvas/Index.vue`      | a consumer of the kind maps, reading the view map in phase 1                       |
| `apps/web/app/components/Resource/Survey/Creator/Properties.vue`        | a consumer of the kind maps, reading the view map in phase 1                       |
| `apps/web/app/components/Editor/Shell.vue`                              | the editor shell, taking one declaration and the context in phase 2                |
| `apps/web/app/components/Editor/Shell.test.ts`                          | the shell's suite, holding the two phase 2 scenarios                               |
| `apps/web/app/components/PageBuilder/Editor.vue`                        | an editor, moved onto its declaration in phase 2; its registry is built here       |
| `apps/web/app/components/Resource/Email/Editor.vue`                     | an editor, moved onto its declaration in phase 2                                   |
| `apps/web/app/components/Resource/Dashboard/Editor.vue`                 | an editor, moved onto its declaration in phase 2                                   |
| `apps/web/app/components/Resource/Whiteboard/Editor/Index.vue`          | an editor, moved onto its declaration in phase 2                                   |
| `apps/web/app/components/Resource/Survey/Creator/Shell.vue`             | an editor, moved onto its declaration in phase 2                                   |
| `apps/web/app/services/pageBuilder/pageBuilderLayout.ts`                | the layout the page builder's declaration sits beside                              |
| `apps/web/app/services/emailEditor/emailLayout.ts`                      | the layout the email editor's declaration sits beside                              |
| `apps/web/app/services/dashboard/editor/DashboardLayout.ts`             | the layout the dashboard's declaration sits beside                                 |
| `apps/web/app/services/resource/survey/SurveyEditorLayout.ts`           | the layout the survey's declaration sits beside                                    |
| `apps/web/app/services/whiteboard/layout/constants.ts`                  | the layout the whiteboard's declaration sits beside                                |
| `apps/web/app/components/Dashboard/Index.vue`                           | a component passing the grid options down, moved in phase 3                        |
| `apps/web/app/components/Dashboard/Grid/Index.vue`                      | the grid, reading the options from the dashboard in phase 3                        |
| `apps/web/app/components/Dashboard/Visual/Index.vue`                    | a component passing the grid options down, moved in phase 3                        |
| `apps/web/app/components/Dashboard/Visual/Group.vue`                    | a component passing the grid options down, moved in phase 3                        |
| `apps/web/app/components/Dashboard/Visual/Preview/Container.vue`        | the preview, whose draw of the open dashboard or another one decides phase 3       |
| `apps/web/app/components/Dashboard/Editor/Content.vue`                  | the editor content binding the compact type, whose bindings are removed in phase 3 |
| `openspec/changes/architecture-scene-components/design.md`              | the scene change, excluded here and named as the first instance of the pattern     |
