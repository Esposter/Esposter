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
| 2   | Editor shell takes one declaration per editor       | 2     | adds about 27, see the Phase 2 record        | low to medium |
| 3   | Dashboard grid reads its options from the dashboard | none  | about 10 to 15                               | low to medium |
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

**Phase 2 record: stopped at measurement.** The phase was measured before it was built, and it stops there. As written it adds lines, and it hides no mistake the five consumers make today, so nothing is deleted and no name is swept.

- **Before.** `Editor/Shell.vue` is 162 lines. The five editors are 608 lines: the page builder 136, the email editor 191, the dashboard editor 37, the whiteboard 147 and the survey creator shell 97.
- **Net, projected from the written shape.** Each declaration sits beside its layout with the imports it needs and a `satisfies` line, and the shell takes one `definition` prop. The consumers lose 32 lines, the five declarations add 56, the shell loses 8 and the new `EditorDefinition` model file adds 11. The net is about +27. With every import left out on both sides it is about +22, so no reading of the count removes lines.
- **Probes first.** The phase's two scenarios were written as tests against a `definition` prop and run against the current shell. Both fail: the shell reads no `layout` from a `definition` prop, so setup throws, and Vue reports the four old props as missing. The other fourteen suite tests pass, since the shell still takes its props. The probe tests are not landed, because the phase stops.
- **Awkwardness, per editor.**
  - Page builder: its registry closes over `announce`, `startPaletteDrag`, `getFrameGeometry`, `findings` and `resourceId`, which `usePageBuilderEditor` and the critique hold in the component. A declaration that is a function of the resource id alone cannot build it, so the registry stays in the component, which merges it into the declaration. **The registry cannot sit beside its layout.**
  - Email: the design did not name it, but its registry also closes over the component's `view` ref, the dataset `error`, the findings and `getNodeTitle`. It cannot sit beside its layout either.
  - Dashboard, whiteboard and survey: their registries already live in modules (`DashboardEditorRegistry`, `WhiteboardContentComponentMap`, `SurveyEditorRegistry`), so each declaration can sit beside its layout.
  - Context: the design said four editors have no mode or tool. Two do, the dashboard (`getDashboardEditorContext` returns both empty) and the page builder. Email and survey have a mode and the whiteboard has a tool.
  - Name maps: the dashboard and the whiteboard pass one map as both panel and region names. The declaration keeps both fields, each pointing at that map, so the one repeated pass the design named stays.
- **Verdict.** Stop. The gain the phase promised, one declaration per editor, costs more lines in declaration files than the props it replaces. A missing prop is already a typecheck error, and the read found no wrong pair of maps, so there is no mistake for the declaration to hide. The consumers do read simpler, one binding for five, but the phase's stop rule is lines or a hidden mistake, and it meets neither.
- **Spec requirement.** The requirement "An Editor Mounts Its Shell From One Declaration" stays in the spec delta as written, pending the owner's call. Its registry clause describes a registry this record found cannot sit beside its layout.

### 3. Dashboard grid reads its options from the dashboard (rejected)

**Rejected.** The preview container draws the open dashboard, and across the seven files the chain runs through, 31 of 559 lines name a collision or compact type, so reading the options from the dashboard store would remove about 22 of them. The grid, the visual index and the group are also drawn by the published view (`apps/web/app/components/Resource/Dashboard/View.vue`), which holds its dashboard in its own instance rather than the store, so the store needs a bridge of 10 to 15 lines into the editor's state, a net of 7 to 12 lines removed. That is the trade of near-zero lines for state read from elsewhere that the PDF viewer was rejected for, so the props stay.

### 4. PDF viewer parts read the viewer they sit in (rejected)

**Rejected.** Injecting the viewer's state would remove about 20 consumer lines and add provide and inject plumbing to the package and the viewer, so the net gain is near zero. It swaps the explicit props each part reads one level from its parent for state it reads from an ancestor it cannot see in its template, so it takes no mistake away. The seven parts keep their props, and the sidebar keeps its page-scoped object.

### 5. Tween on a changing value (not phased)

Two files tween a value that changes: the dungeons bar component keeps a tween reference, a watcher and a `useTween` call, and the monster-death animation service calls `useTween` directly. The repetition is about eight lines, below what a phase is worth, so it waits for a third consumer.

## Phases

1. **Survey node kinds** (candidate 1). Probes first: the two tests fail on the five maps. Then the view map and the ten consumers, then the deletion of the five maps and the sweep of their names.
2. **Editor shell declaration** (candidate 2). The shell tests fail on the current props. Then one declaration per editor and the five editors move, with the page builder's registry decided in the phase. Then the removed props are deleted. Stopped at measurement: the phase adds lines, so the Phase 2 record holds the numbers and the verdict.

Each phase's tasks each name the test written first, and the scenario that test carries is quoted in the phase's first task.

## Decisions

- **Phases in one change, not a program.** The change's open tasks stay within the task limit the proposal rule sets. Rejected: a program of one change per phase, which would split one pattern across folders that each restate it.
- **Consumer redesign in the phase that changes the component.** Rejected: a call-for-call swap in a later sweep, which leaves the component with the old and the new shape at once, and the no-compatibility-debt rule refuses that.
- **The survey view map in the app, not the engine.** Rejected: moving it into `vue-survey-engine-headless`, which would make a headless package import the app's icons and components.
- **The editor declaration beside its layout, with the registry where it is built.** Rejected: moving every registry into `vue-editor-layout-headless`, which would make a headless package import the app's components.
- **The context stays in each editor.** Rejected: a shell-computed context, since the selection an editor reports differs in kind, and a shell that knew all of them would be the editors' logic in one place.
- **Phase 2 stops at measurement.** Rejected: building the editor declaration beside each layout as phase 2 was written, since it adds lines and cannot hold the two registries that close over their component (the Phase 2 record).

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

| File                                                                    | Role                                                                           |
| :---------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| `apps/web/app/services/resource/survey/SurveyNodeTypeIconMap.ts`        | the icon per kind, merged into the view map in phase 1                         |
| `apps/web/app/services/resource/survey/SurveyFieldComponentMap.ts`      | the field component per kind, merged into the view map in phase 1              |
| `apps/web/app/services/resource/survey/SurveyNodeExtrasComponentMap.ts` | the extras component of the kinds that have one, merged in phase 1             |
| `apps/web/app/services/resource/survey/SurveyImageExtras.ts`            | the image extras, merged in phase 1                                            |
| `apps/web/app/services/resource/survey/SurveyImageExtrasKeyMap.ts`      | the image extras keys, merged in phase 1                                       |
| `apps/web/app/services/resource/survey/getSurveyKindItems.ts`           | a consumer of the kind maps, reading the view map in phase 1                   |
| `apps/web/app/services/resource/survey/getSurveyPaletteGroups.ts`       | a consumer of the kind maps, reading the view map in phase 1                   |
| `apps/web/app/components/Resource/Survey/Field/Index.vue`               | a consumer of the field map, reading the view map in phase 1                   |
| `apps/web/app/components/Resource/Survey/Creator/Canvas/Index.vue`      | a consumer of the kind maps, reading the view map in phase 1                   |
| `apps/web/app/components/Resource/Survey/Creator/Properties.vue`        | a consumer of the kind maps, reading the view map in phase 1                   |
| `apps/web/app/components/Editor/Shell.vue`                              | the editor shell, taking one declaration and the context in phase 2            |
| `apps/web/app/components/Editor/Shell.test.ts`                          | the shell's suite, holding the two phase 2 scenarios                           |
| `apps/web/app/components/PageBuilder/Editor.vue`                        | an editor, moved onto its declaration in phase 2; its registry is built here   |
| `apps/web/app/components/Resource/Email/Editor.vue`                     | an editor, moved onto its declaration in phase 2                               |
| `apps/web/app/components/Resource/Dashboard/Editor.vue`                 | an editor, moved onto its declaration in phase 2                               |
| `apps/web/app/components/Resource/Whiteboard/Editor/Index.vue`          | an editor, moved onto its declaration in phase 2                               |
| `apps/web/app/components/Resource/Survey/Creator/Shell.vue`             | an editor, moved onto its declaration in phase 2                               |
| `apps/web/app/services/pageBuilder/pageBuilderLayout.ts`                | the layout the page builder's declaration sits beside                          |
| `apps/web/app/services/emailEditor/emailLayout.ts`                      | the layout the email editor's declaration sits beside                          |
| `apps/web/app/services/dashboard/editor/DashboardLayout.ts`             | the layout the dashboard's declaration sits beside                             |
| `apps/web/app/services/resource/survey/SurveyEditorLayout.ts`           | the layout the survey's declaration sits beside                                |
| `apps/web/app/services/whiteboard/layout/constants.ts`                  | the layout the whiteboard's declaration sits beside                            |
| `openspec/changes/architecture-scene-components/design.md`              | the scene change, excluded here and named as the first instance of the pattern |
