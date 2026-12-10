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

**The ban is a selector list, not the vize rule.** `script/define-props-destructuring` with its default `always` flags an unbound `defineProps` too, which is the form the props page keeps. Its default is rejected in [the rule probe](../2026-12-09-architecture-vize-rule-probe/design.md). Its `only-when-assigned` option does tell the two apart, and the rule with that option later replaced this ban. Rejected: turning the vize rule on with its default, which would flag every template-only prop as unused.

**The ban is a selector list, not a JS plugin.** The ban is a shape in one node, which the selector mechanism expresses,
and the lint-toolchain ladder writes a ban in the first mechanism that can express it. Rejected: a local JS plugin,
which would pay the plugin floor for one selector.

**A whole props object handed on as one value takes a directive, not an exception.** A component whose script does not
read its props object, but passes the object on whole, keeps the binding under a `limit` directive. Four shapes meet it:
the icon components and the item model spread the object onto a child group, which takes every attribute a parent passes;
the dungeon scene and the file renderer forward it to a child that takes the same props; the SchemaForm renderers hand it
to JSON Forms, whose state mappers take a renderer's whole props as the control's own props; and the world screen forwards
every prop but its own hold to its session. A destructure would name each attribute the receiver accepts, which the type
system cannot list, so the directive's kind is `limit`. Rejected: a file-level exemption, which would also hide the next
binding written in the same file.

**The SchemaForm composable keeps its whole-props contract.** `useSchemaFormControl` and the renderers that call JSON
Forms' state mappers take the renderer's props whole, because JSON Forms' own-props contract is one object. Rejected:
destructuring the named fields and rebuilding the object with a rest element in each renderer, which changes the
composable's contract to a getter and repeats the undefined defaults of the boolean fields in every renderer, all for the
same pass-through the directive already records. Rejected: destructuring from `withDefaults(...)`, which the Vue compiler refuses
with reactive destructure disabled.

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
| `apps/web/app/components/Ui/SchemaForm/Text.vue`                                   | A renderer's props object, kept under the `limit` directive (JSON Forms' own props)   |
| `apps/web/app/composables/ui/useSchemaFormControl.ts`                              | The composable whose whole-props contract the SchemaForm decision keeps               |
| `packages/genshin-world/src/components/World/Screen/Index.vue`                     | A forward of every prop but its hold, kept under the `limit` directive                |

## Notes

- A site the script reads and the template reads both takes the destructure, and the template reads the bare name. A
  prop only the template reads leaves the destructure, since the template still reads it by its bare name, and the
  `props-interface` rule reports it when it stays bound.
- A reactive destructure keeps reactivity in Vue 3.5, including inside a `watchEffect`, so the destructure changes no
  behaviour a caller sees.
