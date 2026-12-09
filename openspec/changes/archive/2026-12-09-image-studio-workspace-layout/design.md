# Image Studio workspace layout

This page builds on [generation](../../specs/image-studio/generation/design.md) as built.

## References

Task 1.1 read these sources. None of them settles where a prompt, an image and a setting sit on the screen, so the layout below rests on the owner's description of the two screens.

- [Google AI Studio, image generation](https://aistudio.google.com/docs/image-generation), reached through a redirect from `ai.google.dev/gemini-api/docs/image-generation`. It lists the settings a request takes: aspect ratio, image size (1K, 2K and 4K, with 512px on one model), output type and thinking level. It names no seed, in the API or the studio, and describes no arrangement of the screen. The reading tool gives text, not the screenshot itself, so the screen's middle, bottom and side are not recorded from it.
- [ChatGPT image generation](https://help.openai.com/en/articles/11084440-chatgpt-image-generation), the help article. It describes an aspect-ratio menu and the web editor's Resize and Comment tools, with no placement for any of them. A second help article, under the identifier 8922485, returned a not-found response and was not read.
- [Introducing the new ChatGPT Images](https://openai.com/index/new-chatgpt-images-is-here/), the announcement. It places the Images space in the sidebar on the web and on mobile, with presets, and describes no prompt box, result area or setting.

The screens' own screenshots could not be read, so what the middle, the bottom and the side of each one hold is not recorded here. The one thing the Google page does settle is that a seed is not offered there, so the seed is a setting this page adds beyond that reference.

## Decisions

- **Work in the middle, settings on the right.** The image fills the main column, the prompt and Create sit together under it, and the settings sit in a right drawer. Rejected: the one stacked column, where each new setting pushes the image further down.
- **The page fills its width, and its work column is capped.** The studio's root takes the full width of its parent, so the drawer and the main column share the window. The image and the prompt sit in one column of the page's largest reading width, centred in the main column, since a 1024 image at the full width of a wide window is taller than the window. Rejected: the centred column of the landing page, which the studio no longer uses.
- **The panel is the app's own drawer.** It is the default layout's right drawer, opened on a narrow window by `AppDrawerButton` as the `ui-library` skill's app shell page says. The layout reads its drawers once, as it mounts, so the page keys the layout on whether the model is ready: the drawer appears with the studio, and the landing page keeps no drawer. Rejected: a panel of the page's own, a second way for a drawer to behave.
- **The settings are one Zod schema drawn by `UiSchemaForm`.** Each setting is one entry of `imageStudioSettingsFormSchema`, its field with its default, so a new setting is one entry. The check a generation waits on and the settings type both derive from that schema with the defaults taken off, so a setting in it is gated as well as drawn. The generate settings type is a plain interface extending the settings type with the prompt added. The schema form draws the size as a choice, the step count and the seed as number fields. The one control the schema form cannot draw is a button, so the new-seed button sits beneath the form as a plain library button rather than a second form mechanism.
- **No library was added.** The drawer uses the schema form, the default layout's drawer, `AppDrawerButton` and `UiButton`, all already in the app, and the seed comes from the platform's Web Crypto random source.
- **A setting appears only if the pipeline honours it.** `generateImage` takes a width and a height, a seed and a step count, so the drawer offers the size as a square, the seed and the steps, and nothing it does not take. Another shape than square is offered only once the model is shown to draw it well.
- **A seed is held until the reader picks another.** Each Create uses the seed the drawer holds, so the same prompt and settings make the same image, and the new-seed button draws a random one. The drawer's values are kept for the session. Rejected: a fresh seed on every Create, which would leave the seed field showing a value no image was made from.
- **Create waits for valid settings.** The drawer's values are checked by the gate derived from the schema they are drawn by, so Create stays off while a value is out of its range.

## Key files

| File                                                             | Role after the change                                               |
| :--------------------------------------------------------------- | :------------------------------------------------------------------ |
| `apps/web/app/pages/image-studio.vue`                            | The default layout, keyed on the model's readiness, with the drawer |
| `apps/web/app/components/ImageStudio/Index.vue`                  | The landing page, the loading states, and the studio's work column  |
| `apps/web/app/components/ImageStudio/SettingsPanel.client.vue`   | The drawer's schema form and the new-seed button beneath it         |
| `apps/web/app/components/ImageStudio/PromptForm.vue`             | The prompt, its examples and Create                                 |
| `apps/web/app/models/imageStudio/ImageStudioSettingsForm.ts`     | The settings schema: each field with its default                    |
| `apps/web/app/models/imageStudio/ImageStudioGenerateSettings.ts` | The generate settings: the settings interface with the prompt added |
| `apps/web/app/store/imageStudioSettings.ts`                      | The drawer's values, held for the session                           |
