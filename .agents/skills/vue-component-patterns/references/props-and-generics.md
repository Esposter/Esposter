# Typing a component's props, models and variants

Read when a prop or model type depends on a value-set or discriminant key, when one component is absorbing several data variants, or when a boolean prop has a default. The `is` prefix and the "type as the non-default literal" rule itself are in `SKILL.md`.

## Generic SFC components

When a component's model value (or other prop) type depends on a value-set or discriminant key, make the component generic:

```vue
<script setup lang="ts" generic="TKey extends SomeValueSet">
// SomeValueSet is a value set of strings (e.g. `{ A: "A" } as const`), so interface keys are string literals.
// Model values use "" as the empty-string sentinel and never `| null` (see the typescript / string-utils skills):
interface ModelValueMap {
  A: boolean;
  B: string;
}

const modelValue = defineModel<ModelValueMap[TKey]>({ required: true });
</script>
```

- Use `interface` (not `type`) for the value map — value-set values map directly to string literal keys.
- Define the interface locally (not exported unless reused elsewhere).
- The map type drives the **prop's** inference at call sites where the key type is statically known. It never drives the model's update: vize's strict template check types a `v-model`'s update at the generic's default or constraint, not at the call site's inference, so a parent whose target is the narrower call-site type fails the check. A generic that changes the model's shape (one value or several, a value per kind) is two components or one fixed shape instead.
- For `as const satisfies` maps, use `Record<Exclude<TValueSet, ExcludedVariant>, ValueType>` to exclude variants using a different component path (e.g. Boolean → checkbox, not text field).
- If TypeScript can't narrow `TKey` in template `v-if`/`v-else` branches (correlated generics limitation), fall back to the union of all possible values (e.g. `FooValue`) for `defineModel` — the prop type still provides call-site inference.
- **A boolean prop typed by the generic gets no Boolean runtime type.** Vue's compiler cannot resolve `TMultiple extends boolean` to `Boolean`, so it declares the prop `{ type: null }`, and a bare `is-multiple` arrives as `""`, which reads false. Such a prop is read by presence, `isMultiple !== undefined && isMultiple !== false`, so a bare attribute and a bound `true` both turn it on — though a mode switch typed by the generic is usually the model-shape generic the bullet above rules out.

## Per-variant type correctness

**Match each component's props/model types exactly to the data it handles** — don't mix concerns via union types + `v-if` + null-coalescing inside one component.

- If logic differs per variant (e.g. date formatting for `BarFoo` vs plain text for `Foo<Baz>`), split into focused components (`FooInputBar.vue`, `FooInputBaz.vue`).
- Each component accesses its props directly without defensive coalescing (`foo.format`, not `foo.type === FooType.Bar ? foo.format : ""`).
- A **dispatcher** component (e.g. `FooInput.vue`) is acceptable at the routing level to delegate to the right sub-component — type casts in the dispatcher are necessary and acceptable at that boundary.

## Boolean props — the literal forms

```ts
// Foo.vue — defaults false → only `true` is meaningful
interface Props {
  isDense?: true | undefined;
}
defineProps<Props>(); // the template reads isDense as true | undefined
```

```ts
// Bar.vue — defaults true → only `false` is meaningful
interface Props {
  isInteractive?: false | undefined /* ... */;
}
const { isInteractive = true } = defineProps<Props>(); // boolean at runtime
```

A Boolean prop with no default reads `false` when the parent gives none, so a prop that must tell absent from false declares `undefined` as its default: `const { isVisible = undefined } = defineProps<Props>();`. The default is an own property of the prop's options, so the absent value stays `undefined` (`packages/vue-threejs-headless/src/components/SceneObject.vue` reads its visibility this way).

A **derived/computed** value still fits the literal type as long as it can only be the default or its opposite — map the default branch to `undefined` instead of widening to `boolean`:

```vue
<!-- isDense ? false : undefined → type `false | undefined`, matches `isInteractive?: false | undefined` -->
<Bar :is-interactive="isDense ? false : undefined" />
```

**A genuinely two-way boolean is typed `boolean`.** The prop carries a real, changeable boolean: a `v-model` / `defineModel<boolean>()`, or a ref/computed whose value legitimately flips **both** ways at the call site. A flag that only ever toggles away from its default is not this case — keep it a literal.
