# Interface art

The recreation's interface art is made from the game's own stills and exports: each mark, icon and ornament its screens draw is traced or measured by our tooling, and a picture the game draws is never shipped, so the place it fills draws a stand-in instead: a disc or plate in the picture's measured colour where one is measured, and a plain shape elsewhere.

The interface is measured from stills and recordings first, as the [derived assets](../derived-assets/design.md) page's first branch sets out, so the install is read only for a name, an export or a colour. Each piece still drawn as a stand-in is named as an `Asset:` line on the [roadmap](../../../changes/genshin-roadmap/tasks.md) item of the screen that holds it, and is linked there rather than listed here.

## How a kind of art is routed

```mermaid
flowchart TD
  A["A piece a screen draws"] --> P{"Is it a picture?<br/>a portrait, card face, banner or hall picture"}
  P -->|"yes"| S["Stand-in: the measured colour of its place"]
  S --> M["Missing asset: an Asset line on its roadmap item"]
  P -->|"no: a mark, icon or ornament"| R{"Is it drawn whole in a still?"}
  R -->|"yes"| T["Trace the still"]
  R -->|"no: only in the install"| X["Export by name, then trace the export"]
  X --> T
  T --> L{"One tone or several?"}
  L -->|"one"| W["Divide by the scale into the map"]
  L -->|"several"| Y["Split by share, then colour by angle and radius"]
  Y --> W
  C["A plate or a gradient"] --> F["Measure its stops, or fit its tint"]
  W --> V["Compare, then approve"]
  F --> V
```

- **A picture is never traced.** A portrait, card face, banner or hall picture takes a stand-in, and the roadmap line that holds its screen names the picture.
- **A mark, icon or ornament is traced where it is drawn whole.** A still is traced directly. A piece the install holds but no still shows whole is exported by name first.
- **A plate, gradient or colour is measured**, from a still or a texture, and never traced.
- **Every route ends in a compare.** The screen is scored against its reference, and its image is approved only through that compare.

## The routes

**Flat mark, emblem or ornament (one or two tones).** `genshin:parity screens <title>` lists a wiki article's whole-screen stills, and `genshin:parity recordings clip <url>` cuts a section of a public video into the captures folder. `genshin:parity probe` reads a rectangle's ink and edges, and `genshin:parity trace` traces that rectangle as one path. Inner detail is traced at scale 3, the rule `.agents/skills/genshin-parity/references/glyphs.md` sets out. `trace --into <map> --key <key>` divides the path by the scale into the reference's own pixels and writes it as the keyed entry of the map (`writeTracedPath`), through the generated-source formatter. `genshin:parity references pack` writes the references the parity reference map names, then `compare` scores the screen against them and `approve` writes its image.

**Multi-tone icon.** Each tone is found and traced with its share, where a white share on a grey disc is `(luminance - disc) / (255 - disc)`, the rule the glyph references give. `traceToneLayers` splits an icon's tones by its own histogram, the split the talent icons run in `genshin:assets skill-glyphs`, and `genshin:parity polar` reads a ring mark's colours by radius and angle. Each layer is one keyed entry, written the same way as a flat mark.

**Named icon or texture (in the install, not whole in a still).** `genshin:assets ui-find` searches the RectTransform index, which places a piece but names no sprite. `genshin:assets sprites <names>` exports each named sprite or texture the asset index holds into `{data-root}/genshin-parity/references/sprites`, a sprite cut from its atlas. Its `--dry-run` lists each name as found or missing, and `--block` limits the search to one block. Each found name's PNG from an earlier run is removed first, so a name the run wrote nothing for fails rather than passing on an old file. The exported texture then takes the flat or multi-tone route as if it were a still.

**Plate, gradient or mean colour.** `genshin:parity measure <image> <x,y>...` prints the colour under each point, and `genshin:parity probe` reads a rectangle's edges. A surface is read through its material's tint (`tintMaterialTexture`), as `genshin:assets fit windrise --only surfaces` does. A portrait's mean colour is `fitPictureColour`, recorded as `<component>/pictureColours` by `genshin:assets fit <component> --only pictureColours`. That fit is opt-in: a run naming no fit leaves it out, and a named run on a component with no exported portrait refuses rather than writing an empty record over a published one. A gradient stays a constant in its own map beside its component, hand-kept. A fitted colour that is published is a record of the [hosted game data](../hosted-game-data/design.md).

**Picture (portrait, card face, banner, hall picture).** A picture is exported by name for measuring only, kept under `{data-root}` and never committed. Where its colour is measured, that mean colour is the stand-in: the component draws its disc or plate in it, as a constant beside the component, hand-kept. Each such place is an `Asset:` line on the roadmap item that holds its screen.

## The shared pieces

The shared pieces belong to the [interface library](../interface-library/design.md), and a traced shape is placed inside them. `GameRect` places a piece by its RectTransform inside its parent's box, `RoundButton` draws one traced glyph from its path map and centres it, and `OrnamentDivider` draws the traced ends and middle of a rule. `ItemTile` takes an optional traced icon as its art place: the icon is drawn over the whole face, and the count strip is drawn over the foot of the same face.

## The game's names for its art

The install's asset index names each kind, and a name's type says what it is. The routes above close each kind; the names are what the `sprites` and `namecards` exports look up.

| Kind                      | Install name                                                                   | How it is closed                                                                                           |
| :------------------------ | :----------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- |
| Item icons                | Sprite and Texture2D names beginning "UI_ItemIcon_"                            | Exported by name, then traced                                                                              |
| Weapon and artifact icons | beginning "UI_Equip", "UI_Relic", "UI_Weapon", "UI_Artifact" or "UI_Reliquary" | Exported by name, then traced                                                                              |
| Food icons                | beginning "UI_Cook"                                                            | Exported by name, then traced                                                                              |
| Element icons             | beginning "UI_Icon_Element_"                                                   | The element mark is traced from the wiki's render; the install's icons are a second source                 |
| Stat icons                | no name under "UI_Attr" or "UI_FightProp"                                      | None under those prefixes; their Asset line is on the [roadmap](../../../changes/genshin-roadmap/tasks.md) |
| Tab emblems               | beginning "UI_Tab"                                                             | Exported by name, then traced                                                                              |
| Ornaments and frames      | beginning "UI_Frame_" or "UI_Frm_"                                             | Exported by name, then traced                                                                              |
| Duel board art            | "Gcg_CardFace_" for card faces, "UI_Gcg_" for the rest                         | Card faces are pictures; the rest is exported by name, then traced or fitted                               |
| Character portraits       | beginning "UI_AvatarIcon_"                                                     | A picture, measured for its colour only                                                                    |
| Namecard art and icons    | beginning "UI_NameCardPic_" and "UI_NameCardIcon_"                             | Exported by `namecards`, never shipped                                                                     |
| Achievement and quest art | beginning "UI_Achievement" and "UI_Quest"                                      | Exported by name, then traced                                                                              |
| Map and minimap art       | beginning "UI_Map" or "UI_Mini"                                                | Pins traced from the overlay references                                                                    |
| Talent icons              | the wiki's talent renders, not the install                                     | Traced and published by `genshin:assets skill-glyphs`                                                      |
| Fonts                     | "Font" rows in a few blocks                                                    | Not this family: see the face under Decisions                                                              |

## What the code draws

| Piece                                               | File                                                                                                                                                        | What it is                                                                                    |
| :-------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| Round-button glyphs                                 | `packages/genshin-interface/src/services/InterfaceIconPathMap.ts`                                                                                           | traced vectors, drawn by `RoundButton`                                                        |
| Close-button marks                                  | `packages/genshin-interface/src/services/CloseButtonMarkGlyphMap.ts`                                                                                        | traced vectors                                                                                |
| Bag tab glyphs                                      | `packages/genshin-interface/src/services/ItemCategoryGlyphMap.ts`                                                                                           | traced vectors                                                                                |
| Dialogue and blessing marks                         | `packages/genshin-interface/src/services/DialogueChoiceIconPathMap.ts`, `packages/genshin-interface/src/services/BlessingMarkPathMap.ts`                    | traced vectors                                                                                |
| Menu and quest glyphs                               | the glyph maps in `packages/genshin-world/src/services/menu/` and `packages/genshin-world/src/services/quest/`                                              | traced vectors                                                                                |
| Element marks                                       | `packages/genshin-world/src/services/loading/ElementMarkPathMap.ts`                                                                                         | one filled path per element, traced from the wiki's render at full resolution                 |
| Paimon emblem                                       | `packages/genshin-world/src/services/hud/constants.ts` (`PAIMON_EMBLEM_LAYERS`)                                                                             | colour layers, traced from the English client's HUD still                                     |
| Ornaments, check, flourish, server mark, back arrow | `packages/genshin-interface/src/services/constants.ts`                                                                                                      | traced paths                                                                                  |
| Title logos                                         | `scripts/src/services/genshinAssets/fit/fitTitleLogos.ts`                                                                                                   | traced from a name-filtered export of the login's block, at the scale its `TRACE_SCALE` names |
| Item tile                                           | `packages/genshin-interface/src/components/ItemTile/Index.vue`                                                                                              | a rarity gradient face and a count strip, with an optional traced icon in its art place       |
| Rarity faces                                        | `packages/genshin-interface/src/services/ItemRarityFaceGradientMap.ts`                                                                                      | measured gradient stops; the two-star face is provisional                                     |
| Character portrait discs                            | `packages/genshin-interface/src/components/CharacterMenu/Characters/Index.vue`                                                                              | a disc of the portrait's mean tone                                                            |
| Duel board card, plates and die                     | `packages/genshin-world/src/components/Gcg/Screen/Card/Index.vue`, `.../Gcg/Screen/Plates/Index.vue`, `.../Gcg/Screen/Die/Index.vue`                        | a fixed gradient for the card, flat plates, and a clip-path shape for the die                 |
| Attribute stars                                     | `packages/genshin-world/src/services/character/AttributeStarPathMap.ts`, drawn by `packages/genshin-world/src/components/Character/AttributeList/Index.vue` | one traced four-point star per rarity point, drawn white                                      |
| Achievement marks                                   | `packages/genshin-world/src/services/achievement/AchievementMarkPathMap.ts`, drawn by `packages/genshin-world/src/components/Achievement/Screen/Index.vue`  | the laurel, category badge, medal, stamp ring, frame corners and tab, drawn even-odd          |
| Mail marks                                          | `packages/genshin-world/src/services/mail/MailMarkPathMap.ts`, drawn by `packages/genshin-world/src/components/Mail/Screen/Index.vue`                       | traced marks for the header, the list, the foot, the claim arrows and the delete mark         |
| Expedition pin and book                             | `packages/genshin-interface/src/components/ExpeditionScreen/Index.vue`                                                                                      | plain CSS shapes                                                                              |
| Map landmark marks                                  | `packages/genshin-world/src/services/map/JumpLandmarkKindMarkLayersMap.ts`, defined by `packages/genshin-world/src/components/Map/Drawing/Defs/Index.vue`   | a mark written from the reference for each kind a jump lands at, unlocked and locked          |

## Key files

| File                                                                           | Role                                                                                  |
| :----------------------------------------------------------------------------- | :------------------------------------------------------------------------------------ |
| `scripts/src/services/genshinParity/commands/traceCommand.ts`                  | the trace command; `--into` and `--key` write its path into a keyed map               |
| `scripts/src/services/genshinParity/shared/writeTracedPath.ts`                 | writes one traced entry, divided by its scale, through the generated-source formatter |
| `scripts/src/services/genshinAssets/commands/genshinAssetsCommand.ts`          | the `genshin:assets` registry, holding `sprites`, `skill-glyphs`, `fit` and `ui-find` |
| `scripts/src/services/genshinAssets/commands/spritesCommand.ts`                | the `sprites` command's arguments and dry run                                         |
| `scripts/src/services/genshinAssets/sprites/exportSpritesByName.ts`            | exports each named sprite and its atlas, one block at a time                          |
| `scripts/src/services/genshinAssets/sprites/readSpriteRectangle.ts`            | a sprite's rectangle inside its atlas, refused when the sprite is packed rotated      |
| `scripts/src/services/genshinAssets/sprites/cutSprites.ts`                     | cuts each sprite from its decoded atlas by its rectangle                              |
| `scripts/src/services/genshinAssets/shared/exportBlockByName.ts`               | the block export that `namecards` and `sprites` share                                 |
| `scripts/src/services/genshinAssets/namecards/exportNamecards.ts`              | the namecards export, over the shared block loop                                      |
| `scripts/src/services/genshinAssets/skillGlyphs/traceToneLayers.ts`            | splits an icon's tones into layers by their share                                     |
| `scripts/src/services/genshinAssets/fit/tintMaterialTexture.ts`                | reads a texture under its material's tint, for the surface fit and the picture colour |
| `scripts/src/services/genshinAssets/colours/fitPictureColour.ts`               | a picture's mean colour under its tint                                                |
| `scripts/src/services/genshinAssets/colours/createPictureColoursEntry.ts`      | the opt-in `pictureColours` fit of a component's exported portraits                   |
| `scripts/src/services/genshinAssets/fit/runFits.ts`                            | runs a component's fits, leaving the opt-in ones out unless they are named            |
| `scripts/src/services/genshinAssets/fit/fitTitleLogos.ts`                      | traces the title logos from the login's export                                        |
| `packages/genshin-interface/src/services/InterfaceIconPathMap.ts`              | the keyed glyph path map the trace writes into                                        |
| `packages/genshin-interface/src/components/ItemTile/Index.vue`                 | the item tile and its optional art place                                              |
| `packages/genshin-interface/src/services/ItemRarityFaceGradientMap.ts`         | the rarity faces, with the two-star face provisional                                  |
| `packages/genshin-interface/src/services/constants.ts`                         | the ornament, check, flourish, server mark and back arrow paths                       |
| `packages/genshin-interface/src/components/CharacterMenu/Characters/Index.vue` | a portrait's disc in its mean tone                                                    |
| `packages/genshin-world/src/services/character/AttributeStarPathMap.ts`        | the attribute star                                                                    |
| `packages/genshin-world/src/services/achievement/AchievementMarkPathMap.ts`    | the achievement marks                                                                 |
| `packages/genshin-world/src/services/mail/MailMarkPathMap.ts`                  | the mail marks                                                                        |
| `packages/genshin-world/src/services/map/JumpLandmarkKindMarkLayersMap.ts`     | the landmark marks                                                                    |
| `packages/genshin-world/src/components/Map/Drawing/Mark/Index.vue`             | draws a landmark's mark as a use of its kind's def in the drawing                     |
| `packages/genshin-world/src/services/hud/constants.ts`                         | the Paimon emblem's colour layers                                                     |
| `packages/genshin-world/src/services/loading/ElementMarkPathMap.ts`            | the element marks                                                                     |
| `packages/genshin-world/src/components/Gcg/Screen/Card/Index.vue`              | the duel board's card, its fixed plate gradient                                       |

## Decisions

- **A picture is never traced into a shape.** Tracing a painted portrait would ship the game's art in our markup, which the [derived assets](../derived-assets/design.md) rule rules out. Rejected: tracing pictures and comparing the result, since a trace of a picture is still the picture.
- **An item icon takes the same route as a mark, and its compare decides.** Rejected: declaring every item icon a picture from its family name, since the trace is the cheap attempt and the compare is what shows whether a shape reaches its bar.
- **Roadmap lines are linked, never copied.** Rejected: copying every `Asset:` line into this page, since a second copy drifts and the roadmap is regrouped under phase headings while this page is read.
- **A traced mark stays in a keyed code map, and only a roster is published.** The talent icons are published by `genshin:assets skill-glyphs` because they are a roster of hundreds. Rejected: publishing every traced mark as hosted data, since a mark drawn on first paint would wait for a read.
- **One named-icon export serves every family.** `namecards` and `sprites` share one block export (`exportBlockByName`). Rejected: a sprite export per family, since a second loop would repeat it.
- **A fit that reads an export the install must make first is opt-in.** A run that names no fit leaves it out, so a machine without the export keeps the component's other records. A named run that finds no export fails with its own message. Rejected: a silent skip inside the fit, since it would publish an empty record over the published one. Rejected: failing the default run, which would stop every other record of the component on a machine without the export.
- **A sprite is cut from its atlas by the rectangle its dump names.** Rejected: taking AnimeStudio's own PNG of a sprite as it is, since a placement reads the rectangle and not the picture.
- **The two-star face is provisional, lifted from the bag's two-star face.** The stops are the bag cell's two-star face, lifted by the offset its three-star face shows against the reward tile's three-star stops. Rejected: the bag's stops as they are, since the bag cell is a different look. Rejected: a guess with no still, since the bag still shows a two-star face to start from. The [roadmap](../../../changes/genshin-roadmap/tasks.md) names the reward list that replaces these stops.
- **A portrait's colour is measured with no material.** The `pictureColours` fit reads the character component's own texture folder. The component's exports hold no material for a portrait, so the portrait is measured under the tint reader's default, white, which leaves the texture unchanged. Rejected: a `sprites` export as the fit's input, since a second folder per component would be read by one fit alone.
- **The game's face is HYWenHei 85W, the `Login_Title` font of the login's block.** No index row names the face. Its family name, read from that block's export, is `HYWenHei-85W`, and the same block's `Default_SC` font is a different face. The open face that stands in for it is set by the [interface library](../interface-library/design.md)'s text note.
- **The login's sprites come from the `sprites` command.** Rejected: a `--into` option on the command to write the login's folder, since it would be a second output layout for one folder.
- **The attribute stars take no element colour, and the traced star is white.** The lit stars read white in the stills of the elements that have one. Rejected: an element-keyed fill map, since the elements without a still would be guesses.
- **The item tile gains one optional art place.** Rejected: a per-screen icon component, since each screen would repeat the rarity face.
- **The art place takes its traced path as a prop, not from a map keyed by item.** A map keyed by item would hold no entry until its first icon is traced. A caller passes the icon it has, in a 100 unit square over the whole face. An item with none passes an empty string and draws its rarity face alone. Rejected: a face-sized `viewBox` in the tile's own units, since a traced path is already in its reference's square.
- **The achievement marks are traced from the reference, with the stamp's words painted out of a scratch copy.** The stamp's word and date sit over its ring, so the ring is traced from a copy with those two rectangles painted the colour of their surround, and the words stay the page's own text. The frame is symmetric, so its top right corner is the top left trace mirrored, not a second trace. The corner ornaments are traced from copies with the cream panel and blue edges painted to the backdrop, since the tracer would otherwise take the bright panel for the only ink. Rejected: tracing the ring with its words in it, since the words would be drawn twice.
- **Every landmark kind has its own mark, its layers held in `JumpLandmarkKindMarkLayersMap`, so no kind falls back to a circle.** The waypoint's and the statue's pins are each traced in a 42 by 46 box from the overlay references, and the mark draws its pin about the landmark's place at the mark's radius, so a pin is one size at any view's scale. The pin is drawn even-odd, so its inner colours are the map's own. Rejected: a second layer per pin for its inner blue and cyan, which the scale cannot show.

## Sources

- [imagetracerjs](https://github.com/jankovicsandras/imagetracerjs): the public-domain tracer behind `trace`, which the flat-mark and multi-tone routes take as their trace step, unchanged.
