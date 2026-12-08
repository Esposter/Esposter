# Image Studio workspace layout

This page builds on [generation](../../specs/image-studio/generation/design.md) as built.

## Decisions

- **Work in the middle, settings on the right.** The image fills the main column, the prompt and Create sit together under it, and the settings sit in a right panel. Rejected: the one stacked column, where each new setting pushes the image further down.
- **The page fills its width.** A panel beside the work needs the room, and the layout rule for a page holding controls already says so (`.agents/skills/styling/references/layout.md`). Rejected: the centred reading-width column.
- **The panel is the app's own drawer**, with `AppDrawerButton` opening it on a narrow window, as the `ui-library` skill's app shell page says. Rejected: a panel of the page's own, a second way for a drawer to behave.
- **A setting appears only if the pipeline honours it.** `GenerateImageOptions` takes a seed and a step count today, and the form already chooses the size. Another shape than square is offered only once the model is shown to draw it well.
- **The references are looked at before the layout is built.** Screens of Google AI Studio and ChatGPT's image page are captured and read first; this page's shape comes from the owner's description of them, not from a source read here.

## Key files

| File                                                             | Role after the change                       |
| :--------------------------------------------------------------- | :------------------------------------------ |
| `apps/web/app/components/ImageStudio/Index.vue`                  | The studio's columns and its settings panel |
| `apps/web/app/components/ImageStudio/PromptForm.vue`             | The prompt, its examples and Create alone   |
| `apps/web/app/models/imageStudio/ImageStudioGenerateSettings.ts` | Gains the seed and the step count           |
