# Renderless template scope

The renderless pieces are the `.vue` files that make their objects in the script block and draw nothing, so their `<template>` is empty. `vue/valid-template-root` reads an empty template as an error, and the rule is off across the tree to let those files pass. This design narrows that off to the files that need it.

## Decision: a fourth exemption shape, named per file

The renderless pieces take a fourth exemption shape in the lint-directives design: the rule is off in `vite/vueOptions.ts` for an explicit list of files, each one an empty-template piece, with one line in the override's comment that says what the list is. It sits beside the three shapes, because the file is the single place the rule's ban is excused for that piece. The three shapes are overrides in `oxlint.config.ts`, and this one is an override in `vite/vueOptions.ts`, since `vue/valid-template-root` is read by vize, not oxlint. So the section's opening sentence is amended to name both configs as the homes of the shapes, not only `oxlint.config.ts`; a session that writes the override into `oxlint.config.ts` would have no effect.

Alternatives rejected:

- **Keep the repository-wide off.** It would hide invalid roots throughout the tree.
- **A directive in each such file.** It would repeat the same reason in each empty template.
- **A glob over `**/renderless/*.vue`.** It would not match the files, which sit beside their siblings in each area. Rejected because a glob reads the folder rather than the fact that a file is empty.

## How the list stays true

A workspace test reads each tracked `.vue` file using the Vize single-file component parser. It compares the empty inline templates with the exemption paths and reports missing and stale exemptions by filename. Comments and whitespace leave the template empty, and an external template with `src` stays outside the list.

## Lint verification

An unlisted empty inline template is reported by `vue/valid-template-root`. A Vue 3 fragment with two valid roots passes unless a separate single-root rule applies to its path.

## Key files

| Path                                                              | Role                                                                                                                                             |
| :---------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- |
| `vite/vueOptions.ts`                                              | Holds the `vue/valid-template-root` override and its comment                                                                                     |
| `openspec/specs/architecture/lint-directives/design.md`           | The exemption shapes section's opening sentence names `vite/vueOptions.ts` as well as `oxlint.config.ts`, and the section gains the fourth shape |
| `scripts/src/workspace/templates/renderlessTemplateScope.test.ts` | Compares the tracked empty templates with the exemption list                                                                                     |

## Sources

- [Vize's template root rule](https://github.com/ubugeeei-prod/vize/blob/main/docs/content/rules/reference/vue-valid-template-root.md) defines which root content the rule accepts.
- [Vue's fragment guide](https://v3-migration.vuejs.org/new/fragments) documents support for multiple roots.
