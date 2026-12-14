# Renderless template scope

The renderless pieces are the `.vue` files that make their objects in the script block and draw nothing, so their `<template>` is empty. `vue/valid-template-root` reads an empty template as an error, and the rule is off across the tree to let those files pass. This design narrows that off to the files that need it.

## Decision: a fourth exemption shape, named per file

The renderless pieces take a fourth exemption shape in the lint-directives design: the rule is off in `vite/vueOptions.ts` for an explicit list of files, each one an empty-template piece, with one line in the override's comment that says what the list is. It sits beside the three shapes, because the file is the single place the rule's ban is excused for that piece. The three shapes are overrides in `oxlint.config.ts`, and this one is an override in `vite/vueOptions.ts`, since `vue/valid-template-root` is read by vize, not oxlint. So the section's opening sentence is amended to name both configs as the homes of the shapes, not only `oxlint.config.ts`; a session that writes the override into `oxlint.config.ts` would have no effect.

Alternatives rejected:

- **Keep the repository-wide off.** It silences a real root defect in any `.vue` file, which the finding names. Rejected because the rule's job is lost for the whole tree to excuse 43 files.
- **A `vize-disable` directive in each such file.** It satisfies the directive form, but a directive inside an empty template is noise, and each of the 43 would carry a reason that is the same sentence. A shape states that once. Rejected because the design says a whole-file excuse is an override, not a directive per line.
- **A glob over `**/renderless/*.vue`.** It would not match the files, which sit beside their siblings in each area. Rejected because a glob reads the folder rather than the fact that a file is empty.

## How the list stays true

A workspace test reads every `.vue` file in the tracked tree. It fails when a file with an empty template is not in the override's list, and when a listed file has a template with content. Both failures name the file, so the list is edited with the template it describes.

## Key files

| Path                                                    | Role                                                                                                                                             |
| :------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------- |
| `vite/vueOptions.ts`                                    | Holds the `vue/valid-template-root` override and its comment                                                                                     |
| `openspec/specs/architecture/lint-directives/design.md` | The exemption shapes section's opening sentence names `vite/vueOptions.ts` as well as `oxlint.config.ts`, and the section gains the fourth shape |
| `scripts/src/workspace/`                                | Home of the workspace test that holds the list to the tree                                                                                       |
