# Image Studio workspace

The studio page. Before the model is ready it is a landing page, and once the model is ready it is the studio: the image in the middle, the composer beneath it, and the generation settings in a panel on the right.

## How it works

```mermaid
flowchart TD
  typed["Prompt and settings"] --> gate{"Prompt not blank and<br/>every setting valid?"}
  gate -->|no| waits["Create stays disabled"]
  gate -->|yes| making{"An image being made?"}
  making -->|yes| cancel["Cancel generation takes Create's place"]
  making -->|no| create["Create makes the image"]
```

### The landing page

Before the model is ready the page is a centred reading column: a header saying what the studio does, three cards on privacy, cost and the open model, and the setup card or the loading state. A step strip above the setup card and the loading state shows where the reader is. The download itself is the [models](../models/design.md) capability's.

### The studio

Once the model is ready the studio takes the full width of the window. Its middle column holds the image alone, and the composer is pinned beneath it. The image's Save PNG and reuse-seed buttons sit on its top-right corner. The settings are the layout's right drawer, opened by a Generation settings button at the studio's top end. On a narrow window the drawer is a sheet over the page.

### The composer

- The box is one field. Its text is borderless inside the box, and focus marks the field's fill as it does for any text field. The box draws no focus ring.
- Create sits in the box's bottom-right corner. While an image is made, Cancel generation takes its place.
- Enter creates the image and Shift+Enter starts a new line. An Enter that commits an IME candidate does nothing.
- An error from the last generation shows above the box until the next one starts.
- The box and the example prompts span the middle column's full width. The examples wrap beneath the box and show only while the prompt is empty and no image is being made.

### The settings panel

The panel shows the model's name, its download size, the graphics memory each size needs and the licence links. Beneath those it holds the picture field, the seed, the image size and the step count, and under Advanced the negative prompt and the guidance scale.

The picture field is the file field, which takes a picture by its picker or a drop onto it. Once a picture is chosen the picture strength appears beneath it, and the field's clear control removes the picture. The picture is read on the device and never uploaded, and it is not stored: a reload or a new session starts without one.

All the fields come from one Zod schema, each setting a field with its default. The seed's field carries the dice that draws a new random seed. Create checks the values without their defaults, so a cleared value is refused rather than filled in.

### Scrolling

The layout sets the page to the viewport's height, so the window never scrolls and the region the page sits in scrolls instead. On a wide window the studio fits without scrolling. On a narrow window the examples wrap and that region scrolls, so Create ends above the bottom bar.

## Key files

| File                                                           | Role                                                                    |
| :------------------------------------------------------------- | :---------------------------------------------------------------------- |
| `apps/web/app/pages/image-studio.vue`                          | the page: the landing or the studio, and the settings drawer once ready |
| `apps/web/app/components/ImageStudio/Index.vue`                | the landing page, the loading states and the studio                     |
| `apps/web/app/components/ImageStudio/Steps.vue`                | the step strip above the setup and loading states                       |
| `apps/web/app/components/ImageStudio/Canvas.vue`               | the image frame and its Save PNG and reuse-seed buttons                 |
| `apps/web/app/components/ImageStudio/PromptForm.vue`           | the composer: the box, Create or Cancel, and the examples               |
| `apps/web/app/components/ImageStudio/SettingsPanel.client.vue` | the panel's fields, drawn from the settings schema, and the picture     |
| `apps/web/app/store/imageStudioPicture.ts`                     | the picture file the panel holds for the session                        |
| `apps/web/app/models/imageStudio/ImageStudioSettingsForm.ts`   | the settings schema, each field with its default                        |
| `apps/web/app/layouts/default.vue`                             | the drawers, and the region that scrolls                                |
