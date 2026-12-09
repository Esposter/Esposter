# Destructure component props by what the script reads

A component's script binds the props it reads from a destructure of `defineProps`, and never binds the whole props object
to a name. The lint holds that with a selector ban over every component's script.

## How it works

The `vue` skill's props page leaves a prop that only the template reads unbound, so the script's binding names only the
props the script reads. The ban finds the one shape that breaks that: a `VariableDeclarator` whose binding is a plain
name and whose initialiser is a `defineProps` or `withDefaults` call.

```mermaid
flowchart LR
  SRC["a component's script"] --> SEL{"a plain name bound to defineProps or withDefaults?"}
  SEL -->|no: a destructure or no binding| OK["no finding"]
  SEL -->|yes| DIR{"the binding carries a directive naming a pass-through?"}
  DIR -->|yes| OK
  DIR -->|no| FIND["finding: destructure the props the script reads"]
```

The finding fires on the binding, not on a use, so a props object the script only passes to a child component is also a
finding: the child takes the same props, and the parent names them.

## Decisions

**The ban is a selector list, not the vize rule.** `script/define-props-destructuring` on vize cannot tell an unbound
`defineProps` from a bound one, so its findings are the unbound form the props page keeps. Its rule is rejected in [the rule probe](../architecture-vize-rule-probe/design.md), since the assigned form is held here. Rejected: turning the vize rule on, which would flag every template-only prop as unused.

**The ban is a selector list, not a JS plugin.** The ban is a shape in one node, which the selector mechanism expresses,
and the lint-toolchain ladder writes a ban in the first mechanism that can express it. Rejected: a local JS plugin,
which would pay the plugin floor for one selector.

**A whole props object forwarded to a native element takes a directive, not an exception.** The SVG group the icons
render takes every attribute a parent passes, so its props object is spread onto the group as a whole, and a destructure
would name each attribute the group accepts. That is a limit of the type system, so the directive's kind is `limit`.
Rejected: a file-level exemption, which would also hide the next binding written in the same file.

**The enforced scope is every component.** The ban runs over `**/*.vue`, with no list of packages, so a new package is
held without an edit (the `enforcement-ladder` rule against rosters of paths). The three genshin packages and the
headless package the props page covers are inside that scope.

## Key files

| File                                                                               | Role                                                                                  |
| :--------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedPropsSyntaxes.ts`      | The list: the ban over every component's script, with its message                     |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedPropsSyntaxes.test.ts` | The planted-violation suite for the list                                              |
| `scripts/src/services/oxlint/selectorBan/syntaxes/restrictedSyntaxes.ts`           | The sibling list whose comment states the shared-list convention the new list follows |
| `openspec/specs/architecture/lint-toolchain/design.md`                             | The lint's decisions and key files, updated with this ban                             |
| `.agents/skills/vue/references/props.md`                                           | The props convention, which names the enforcer that holds it                          |
| `apps/web/app/components/Clicker/Icon/Strength.vue`                                | A forwarded props object, kept under the `limit` directive                            |
| `apps/web/app/components/Clicker/Icon/Mana.vue`                                    | A forwarded props object, kept under the `limit` directive                            |
| `apps/web/app/components/Clicker/Icon/PinaColada.vue`                              | A forwarded props object, kept under the `limit` directive                            |
| `apps/web/app/components/Clicker/Model/Item.vue`                                   | A forwarded props object, kept under the `limit` directive                            |

## Notes

- The sites already destructured by the phase that ships this change are the ones the script reads. A site the script
  reads and the template reads both takes the destructure, and the template reads the bare name.
- A reactive destructure keeps reactivity in Vue 3.5, including inside a `watchEffect`, so the destructure changes no
  behaviour a caller sees.
