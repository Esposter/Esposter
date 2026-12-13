# Zero-effort components

A proposal for a shared component or headless package to read what its consumers repeat from one declaration or provider, so a consumer declares only what differs. Four candidates were measured before any was built, and all four were refused. Each would replace explicit props, bindings or maps with a declaration or a provider the consumer reads, and none removed net lines while making a mistake impossible. The owner's objection, that the change only moved props around, is what the measurements bore out.

## The shared reason

A restructuring is measured before it is built. One that removes no net lines and makes no mistake impossible does not earn the move, because the explicit prop or map a consumer passes is already the readable form. The measured nets:

| Candidate                                          | Measured net                                                               | Refused because                                                                         |
| :------------------------------------------------- | :------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| 1. Survey node kinds in one view map               | +4 before the consumers, at least +2 after                                 | the merged map loses the field map's every-kind-has-a-field check, and hides no mistake |
| 2. Editor shell takes one declaration per editor   | about +27, about +22 without imports                                       | the page builder's and the email editor's registries close over component state         |
| 3. Dashboard grid reads its options from the store | about 7 to 12 lines removed, a bridge of 10 to 15 against about 22 removed | the published view holds its dashboard in its own instance, so the store needs a bridge |
| 4. PDF viewer parts read the viewer by injection   | about 20 consumer lines replaced by plumbing, net near zero                | it trades explicit props for state read from an ancestor the template cannot see        |

Each candidate's shape is a loop: one declaration or provider holds what the consumers share, the consumers declare only their difference, and whatever awkwardness a consumer found is fed back into the component.

```mermaid
flowchart TD
  DECL["one declaration or provider the component reads"] --> CONSUMERS["consumers declare only what differs"]
  CONSUMERS --> AWK{"does a consumer still wire something by hand?"}
  AWK -->|"yes: the awkwardness is recorded"| FEED["the component takes it as a default, a provided value or an optional field"]
  FEED --> DECL
  AWK -->|"no"| DELETE["the old prop, map or binding is deleted in the same change"]
```

## 1. Survey node kinds in one view map

Five maps in `apps/web/app/services/resource/survey` are keyed by node kind: the icon, the field component, the extras component, and the image extras with their key map. Together they are 116 lines. The candidate merged them into one `SurveyNodeViewMap` of 108 lines and a 12-line view type, a net of +4 before the consumers. Each of the 21 kinds costs an opening and a closing brace line, 42 lines, which the five file headers do not repay. Five app files read the maps, not the ten first counted, and Properties saves two import lines, so the phase nets at least +2.

The consumers found one awkwardness. `field` is optional on the view, so `Field/Index.vue` takes `Component | undefined` and needs a guard. The `Record` over question kinds that the field map held is what made every question kind carry a field, and the optional key loses it. The typecheck already held icon and field completeness across the five maps, so the gain was one place to read and one entry per kind, not a new guarantee. The view map would stay in the app, since `vue-survey-engine-headless` cannot import the app's icons and components. The write-once standard names this shape as the registry a new case must remember to join ([write once](../../../specs/architecture/write-once/design.md)), and the candidate did not remove it.

## 2. Editor shell takes one declaration per editor

Five editors passed the same five props to `apps/web/app/components/Editor/Shell.vue`, 162 lines, and the five editors were 608 lines together. The candidate placed one declaration beside each layout and gave the shell one `definition` prop. The projected net is about +27: the consumers lose 32 lines, the five declarations add 56, the shell loses 8, and a new `EditorDefinition` model adds 11. Two scenarios written as probes failed against the current shell, and the other fourteen suite tests passed, since the shell still took its props.

The registries close over component state. The page builder's closes over `announce`, `startPaletteDrag`, `getFrameGeometry`, `findings` and `resourceId`, and the email editor's over its `view` ref, the dataset error, the findings and `getNodeTitle`. Neither can sit beside its layout. The dashboard, whiteboard and survey registries already live in modules. The selection each editor reports differs in kind, a node, a visual, element ids or a survey pointer, so the context stays in each editor. The dashboard and whiteboard pass one name map as both panel and region names, and a declaration keeps both fields, so that pass stays. The declarations cost more lines than the props they replace, and a missing prop is already a typecheck error.

## 3. Dashboard grid reads its options from the dashboard

Across the seven files the chain runs through, 31 of 559 lines name a collision or compact type, and reading the options from the dashboard store would remove about 22 of them. The published view (`apps/web/app/components/Resource/Dashboard/View.vue`) holds its dashboard in its own instance rather than the store, so the store needs a bridge of 10 to 15 lines into the editor's state, a net of 7 to 12 lines removed. That is the trade of near-zero lines for state read from elsewhere, which candidate 4 was refused for, so the props stay.

## 4. PDF viewer parts read the viewer they sit in

Injecting the viewer's state would remove about 20 consumer lines from the seven parts and add provide and inject plumbing to the package and the viewer, a net near zero. It swaps the explicit props each part reads one level from its parent for state read from an ancestor the template cannot see, so it takes no mistake away. The seven parts keep their props, and the sidebar keeps its page-scoped object.

## Not phased: a tween on a changing value

Two files tween a changing value, the dungeons bar component and the monster-death animation service. The repetition is about eight lines, below what a phase is worth, so a shared piece would need a third consumer to earn it.

## Surveyed and not carried

- **Form dialogs.** The edit dialog is already one shared component, and the three create buttons differ by title and schema.
- **`AppDrawerButton`.** Six pages place it with their own label and icon, which is already declarative.
- **`vue-phaserjs` beyond the tween.** Its scene objects take a `configuration`, the declarative form.
- **`vue-threejs-headless`.** It has no consumer; the scene work owns it.
- **`vue-block-editor-headless` and `genshin-interface`.** Neither was broken down, so this record makes no claim about them.
- **Scene components.** [The scene components change](../../../changes/archive/2026-12-13-architecture-scene-components/design.md) is its own change and does not depend on this record.
