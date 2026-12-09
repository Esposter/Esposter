# Form bindings and upsert forms

Read when an input needs the split `:model-value` + `@update:model-value` form instead of `v-model`, when a form handles both create and edit, or when deciding what validates a field.

## When the split binding is justified

Default to `v-model="ref"`. Keep the split form only when the update is not a direct assignment to a single ref:

- **Computed get** — `:model-value` derives from more than a bare ref (e.g. `a?.b ?? c`).
- **Multiple writes on update** — the handler sets more than one ref.
- **Extra-arg function call** — `@update:model-value="setFilter(key, $event)"`.
- **Dynamic property assignment** — `@update:model-value="row[col] = $event"`.
- **Assignment under a `v-if` guard** — v-model's generated update closure loses the guard's narrowing, so the strict template check reports the target possibly `undefined`. `vue/prefer-v-model` still reads the plain-statement split (`@update:model-value="item.title = $event"`) as a two-way bind, so the guarded form is a block-bodied handler that names the guard itself: `(title) => { if (!item) return; item.title = title; }`. The guard narrows inside that handler's own body, and the rule reads a block body as no bind, so the form passes both checks.
- **A model that emits wider than its target** — the strict template check types a component's update as the model's declared type, so a model that accepts `undefined` (an optional or `T | undefined` model, a calendar with no day yet) updates a target that cannot hold it only through a guard: a split binding whose handler narrows (`@update:model-value="(newDate) => { if (newDate) date = newDate; }"`, the only form inside a `v-for`), or, for a single binding already behind a writable computed, the computed typed as the model's type with its setter narrowing (`computed<string[] | undefined>`). A component that never emits `undefined` keeps its model type anyway: an optional model is typed `T | undefined` on update whatever `T` says, and narrowing it breaks every caller passing `undefined` in.
- **Genuine value transformation** — unit/date-format conversion, bitwise ops (the stored value differs structurally from the displayed one).

## Upsert forms — create vs edit mode

When a form handles both create and edit, use an explicit `isCreate` prop (default `false`) rather than deriving mode from `initialValues`. The parent passes `is-create` explicitly. Use a single `values` ref over per-field refs:

```ts
interface Props {
  initialValues?: Pick<Foo, "bar" | "baz"> | undefined;
  isCreate?: true | undefined;
}
const { initialValues = { bar: "", baz: "" }, isCreate } = defineProps<Props>();
const { cloned: values } = useCloned(() => initialValues);
```

- **`useCloned`, never `ref(initialValues)`** — a bare `ref` makes the prop's own object the editable state, so the first keystroke mutates the parent's row before anything is saved, and it never resyncs when the source changes. The exception is a copy-once `ref({ ...initialValues })`, which is right when the parent passes a fresh literal on every render, since `useCloned` would re-clone and reset the draft each time. The `sync`/`clone` options are in `references/watch-decision-tree.md`.
- Template binds to `values.bar` etc. (auto-unwrapped); emit passes `values` directly.
- `isCreate` drives button text: `isCreate ? 'Create Foo' : 'Edit Foo'`.
- Create page passes `is-create`; update page passes `:initial-values` (no `is-create`).

The same `isCreate?: true` pattern applies to dialog buttons (e.g. `Foo/EditDialogButton`), where it also skips the equality check that would disable the save button when state matches the original.

## A settings draft is the form's, not the row's

A settings panel that saves on blur binds a **`useStoredDraft` over the row's value**, never a clone of the row and never
the row itself: the draft follows the row until the user edits it, and a rolled-back write leaves it where the user typed it (`references/watch-decision-tree.md`, section 3).

## Never normalize in Vue — trust the server schema

**No trimming in Vue** — lint-enforced (`restrictedTrimSyntaxes.ts`). Let raw input flow through `v-model="name"`; trimming as the user types swallows spaces mid-word, and the tRPC input schema normalizes what is sent. Parsing a string (CSV, a pasted link) is a service's job, where `normalizeString` is the default trim.

Validity checks `safeParse` the shared schema (`:disabled="!nameSchema.safeParse(name).success"`); dirty-state comparisons parse **both** sides (`topicSchema.safeParse(editedTopic).data !== topicSchema.safeParse(storedTopic).data`), since a stored value the schema would normalize otherwise reads as dirty the moment the form opens; submit handlers pass raw values with no guards, emptiness checks or local normalization. The only client-side validation is that disabled state plus the library's field rules (`UiRules`) for inline errors.
