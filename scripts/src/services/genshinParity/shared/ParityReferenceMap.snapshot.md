# Parity scores

Every reference's last `pnpm -C scripts genshin:parity compare`, which rewrites its own row (`--all` rewrites them
all). The mean difference, the tone and FLIP's perceptual error run from 0 (identical) up; the shape is the share of
the reference's edges the shot shares, 1 identical. Commit it with the change that moved it, as a bench's report is
committed.

| Reference                              | Screen                      |                                                                 Mean difference | Shape |   Tone |   FLIP |
| :------------------------------------- | :-------------------------- | ------------------------------------------------------------------------------: | ----: | -----: | -----: |
| `achievement-screen`                   | `AchievementScreen`         |                                                                           3.56% | 0.919 |  1.29% | 0.1612 |
| `archive-screen`                       | `ArchiveScreen`             |                                                                           9.00% | 0.897 |  2.01% | 0.3243 |
| `character-artifacts`                  | `CharacterScreen`           |                                                                           2.86% | 0.924 |  0.89% | 0.1220 |
| `character-artifacts-tabs`             | `CharacterScreen`           |                                                                           0.88% | 0.976 |  0.32% | 0.0474 |
| `character-attributes`                 | `CharacterScreen`           |                                                                           1.58% | 0.978 |  0.56% | 0.0674 |
| `character-attributes-panel`           | `CharacterScreen`           |                                                                           2.94% | 0.944 |  1.54% | 0.1428 |
| `character-attributes-tabs`            | `CharacterScreen`           |                                                                           0.97% | 0.985 |  0.34% | 0.0441 |
| `character-attributes-top`             | `CharacterScreen`           |                                                                           6.15% | 0.846 |  2.14% | 0.2645 |
| `character-constellation`              | `CharacterScreen`           |                                                                           1.88% | 0.905 |  0.88% | 0.0746 |
| `character-constellation-tabs`         | `CharacterScreen`           |                                                                           1.31% | 0.979 |  0.44% | 0.0478 |
| `character-talents`                    | `CharacterScreen`           |                                                                           1.97% | 0.918 |  0.71% | 0.0830 |
| `character-talents-tabs`               | `CharacterScreen`           |                                                                           0.89% | 0.978 |  0.28% | 0.0466 |
| `character-weapons`                    | `CharacterScreen`           |                                                                           2.58% | 0.916 |  0.82% | 0.1030 |
| `character-weapons-tabs`               | `CharacterScreen`           |                                                                           0.89% | 0.976 |  0.30% | 0.0453 |
| `cooking-screen`                       | `CookingScreen`             |                                                                           1.17% | 0.938 |  0.53% | 0.0540 |
| `court-of-fontaine-location`           | `WorldScreen`               |                                                                          21.15% | 0.224 | 16.61% | 0.6791 |
| `crafting-strongbox`                   | `CraftingStrongbox`         |                                        pending: no screenshot of the screen yet |       |        |        |
| `crafting-table`                       | `CraftingScreen`            |                                           pending: its recording is not on disk |       |        |        |
| `dialogue-choices-line`                | `DialogueTalk`              |                                                                           8.70% | 0.925 |  1.94% | 0.2502 |
| `dialogue-choices-replies`             | `DialogueTalk`              |                                                                          13.02% | 0.856 |  8.34% | 0.4185 |
| `dialogue-choices-speaker`             | `DialogueTalk`              |                                                                           6.37% | 0.798 |  4.63% | 0.2878 |
| `dialogue-line`                        | `DialogueTalk`              |                                                                           8.52% | 0.987 |  1.64% | 0.2789 |
| `dialogue-paimon-line`                 | `DialogueTalk`              |                                                                           8.56% | 0.962 |  1.36% | 0.2339 |
| `everfrozen-earth-location`            | `WorldScreen`               |                                                                          21.38% | 0.243 | 19.17% | 0.6961 |
| `exit-prompt`                          | `MenuExit`                  |                                                                           1.59% | 0.999 |  1.24% | 0.1205 |
| `expedition-screen`                    | `ExpeditionScreen`          |                                                                           1.56% | 0.934 |  0.44% | 0.0674 |
| `fishing-screen`                       | `FishingScreen`             |                                                                           0.05% | 0.998 |  0.03% | 0.0035 |
| `forge-screen`                         | `ForgeScreen`               |                                                                           3.32% | 0.843 |  1.90% | 0.1427 |
| `forge-screen-ores-done`               | `ForgeScreen`               |                                                                           2.73% | 0.870 |  1.57% | 0.1328 |
| `forge-screen-queues`                  | `ForgeScreen`               |                                                                           3.22% | 0.803 |  1.75% | 0.1522 |
| `forge-screen-refused`                 | `ForgeScreen`               |                                      pending: no screenshot of this variant yet |       |        |        |
| `forge-screen-weapons-done`            | `ForgeScreen`               |                                      pending: no screenshot of this variant yet |       |        |        |
| `gcg-duel-board`                       | `GcgScreen`                 |                                                                           5.01% | 0.603 |  3.34% | 0.2403 |
| `handbook-experience`                  | `HandbookScreen`            |                                                                           3.47% | 0.958 |  1.97% | 0.1828 |
| `health-notice`                        | `SplashHealthNotice`        |                                                                           6.17% | 0.964 |  1.51% | 0.1780 |
| `health-notice-japanese`               | `SplashHealthNotice`        |                                                                           8.38% | 0.873 |  1.54% | 0.2395 |
| `health-notice-mainland`               | `SplashHealthNotice`        |                                                                           4.71% | 0.960 |  1.19% | 0.1419 |
| `hud-paimon-button`                    | `HudScreen`                 |                                                                           1.63% | 0.914 |  2.23% | 0.0940 |
| `hud-stamina-climb`                    | `HudScreen`                 |                                                                           0.62% | 0.787 |  0.75% | 0.0629 |
| `hud-world-keys`                       | `HudScreen`                 |                                                                           2.07% | 0.983 |  1.52% | 0.1296 |
| `hud-world-pickup`                     | `HudScreen`                 |                                                                           2.69% | 0.864 |  1.34% | 0.1277 |
| `inazuma-city-location`                | `WorldScreen`               |                                                                          18.59% | 0.212 | 16.73% | 0.6035 |
| `interaction-prompts-jueyun-chili`     | `InteractionPromptList`     |                                                                           4.63% | 0.954 |  1.79% | 0.2034 |
| `interaction-prompts-pickup`           | `InteractionPromptList`     |                                                                           5.07% | 0.937 |  2.64% | 0.2181 |
| `inventory-food`                       | `InventoryScreen`           |                                                                           3.00% | 0.994 |  1.96% | 0.1851 |
| `inventory-weapons`                    | `InventoryScreen`           |                                                                           5.58% | 0.804 |  2.32% | 0.2458 |
| `liyue-harbor-location`                | `WorldScreen`               |                                                                          19.84% | 0.391 | 17.24% | 0.6757 |
| `loading-startup`                      | `LoadingStartup`            |                                                                           0.07% | 0.765 |  0.04% | 0.0027 |
| `login-dawn-title`                     | `LoginScreen`               |                                                                          10.85% | 0.480 |  7.85% | 0.4432 |
| `login-day-title`                      | `LoginScreen`               |                                                                          13.31% | 0.321 | 10.42% | 0.4841 |
| `login-door`                           | `LoginScreen`               |                                                                          13.40% | 0.205 | 11.04% | 0.5123 |
| `login-door-recording`                 | `LoginScreen`               |                                                                          17.26% | 0.357 | 12.37% | 0.6008 |
| `login-door-session`                   | `LoginScreen`               |                                                                          12.28% | 0.416 |  8.42% | 0.4568 |
| `login-interface-arriving`             | `LoginInterface`            |                                      pending: no screenshot of this variant yet |       |        |        |
| `login-interface-door`                 | `LoginInterface`            |                                                                           0.46% | 0.992 |  0.20% | 0.0381 |
| `login-interface-door-mainland`        | `LoginInterface`            |                                                                           0.57% | 0.975 |  0.38% | 0.0288 |
| `login-interface-downloading`          | `LoginInterface`            | pending: its only frame is 21:9, which compare stretches the 16:9 shot to match |       |        |        |
| `login-interface-loading`              | `LoginInterface`            |                                                                           0.28% | 0.994 |  0.13% | 0.0250 |
| `login-interface-loading-game`         | `LoginInterface`            |                                      pending: no screenshot of this variant yet |       |        |        |
| `login-interface-mainland-rating`      | `LoginInterface`            |                                                                           3.01% | 0.992 |  2.34% | 0.1915 |
| `login-interface-title`                | `LoginInterface`            |                                                                           0.36% | 0.996 |  0.24% | 0.0158 |
| `login-night-title`                    | `LoginScreen`               |                                                                           9.42% | 0.369 |  7.01% | 0.3917 |
| `login-screen-dusk`                    | `LoginScreen`               |                                                                          20.18% | 0.349 | 14.45% | 0.6674 |
| `mail-screen`                          | `MailScreen`                |                                                                           4.96% | 0.659 |  3.12% | 0.2035 |
| `map-overlay-galesong`                 | `MapOverlay`                |                                                                           6.27% | 0.751 | 21.99% | 0.4876 |
| `map-overlay-jueyun`                   | `MapOverlay`                |                                                                          13.94% | 0.396 | 30.71% | 0.6342 |
| `menu-exit-hover`                      | `MenuExit`                  |                                                                           1.69% | 0.999 |  1.32% | 0.1237 |
| `menu-exit-pressed`                    | `MenuExit`                  |                                                                           1.59% | 0.996 |  1.29% | 0.1233 |
| `menu-paimon-disabled`                 | `MenuPaimon`                |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-paimon-hover`                    | `MenuPaimon`                |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-paimon-pressed`                  | `MenuPaimon`                |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-time`                            | `MenuTime`                  |                                                                           0.70% | 0.895 |  1.19% | 0.0304 |
| `menu-world-level-prompt`              | `MenuWorldLevelPrompt`      |                                        pending: no screenshot of the screen yet |       |        |        |
| `menu-world-level-prompt-hover`        | `MenuWorldLevelPrompt`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-world-level-prompt-pressed`      | `MenuWorldLevelPrompt`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-world-level-prompt-revert`       | `MenuWorldLevelPrompt`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `mondstadt-city-location`              | `WorldScreen`               |                                                                          22.94% | 0.314 | 20.86% | 0.6845 |
| `nasha-town-location`                  | `WorldScreen`               |                                                                          32.68% | 0.291 | 27.56% | 0.7918 |
| `paimon-menu`                          | `MenuPaimon`                |                                                                           3.73% | 0.930 |  1.92% | 0.2058 |
| `paimons-bargains-screen`              | `PaimonsBargainsScreen`     |                                                                           6.12% | 0.633 |  3.57% | 0.2770 |
| `party-screen`                         | `PartyScreen`               |                                                                           4.26% | 0.366 |  2.51% | 0.1582 |
| `people-of-the-springs-location`       | `WorldScreen`               |                                                                          22.29% | 0.222 | 17.64% | 0.7110 |
| `props-fixture`                        | `PropsFixture`              |                                                                           0.00% | 1.000 |  0.00% | 0.0000 |
| `publisher-splash`                     | `SplashPublisher`           |                                                                           0.07% | 1.000 |  0.01% | 0.0036 |
| `quest-screen`                         | `QuestScreen`               |                                                                           2.11% | 0.941 |  1.02% | 0.1004 |
| `quest-screen-details`                 | `QuestScreen`               |                                                                           1.34% | 0.963 |  0.70% | 0.0644 |
| `quest-screen-header`                  | `QuestScreen`               |                                                                           3.37% | 0.999 |  2.70% | 0.1857 |
| `quest-screen-list`                    | `QuestScreen`               |                                                                           3.16% | 0.941 |  1.59% | 0.1543 |
| `reputation-screen`                    | `ReputationScreen`          |                                                                           1.99% | 0.875 |  1.39% | 0.1429 |
| `settings-audio-rows`                  | `MenuSettings`              |                                                                           1.01% | 0.997 |  0.38% | 0.0742 |
| `settings-graphics`                    | `MenuSettings`              |                                                                           1.56% | 0.996 |  1.26% | 0.1010 |
| `settings-graphics-rows`               | `MenuSettings`              |                                                                           1.07% | 0.998 |  0.41% | 0.0888 |
| `shop-screen`                          | `ShopScreen`                |                                                                           6.32% | 0.796 |  4.26% | 0.2798 |
| `spiral-abyss-benediction`             | `SpiralAbyssBenediction`    |                                                                           1.70% | 0.979 |  0.48% | 0.0696 |
| `spiral-abyss-entry`                   | `SpiralAbyssEntry`          |                                        pending: no screenshot of the screen yet |       |        |        |
| `splash-title-chinese-traditional`     | `SplashTitle`               |                                      pending: no screenshot of this variant yet |       |        |        |
| `splash-title-japanese`                | `SplashTitle`               |                                                                           0.16% | 1.000 |  0.39% | 0.0342 |
| `splash-title-korean`                  | `SplashTitle`               |                                      pending: no screenshot of this variant yet |       |        |        |
| `statue-blessing`                      | `StatueScreen`              |                                                                           4.96% | 0.939 |  4.07% | 0.2347 |
| `statue-worship`                       | `StatueWorship`             |                                                                           2.29% | 0.755 |  1.29% | 0.1511 |
| `sumeru-city-location`                 | `WorldScreen`               |                                                                          23.87% | 0.271 | 21.33% | 0.6945 |
| `title-splash`                         | `SplashTitle`               |                                                                           0.20% | 1.000 |  0.01% | 0.0089 |
| `title-splash-mainland`                | `SplashTitle`               |                                                                           1.89% | 0.991 |  0.89% | 0.0807 |
| `weapon-screen`                        | `WeaponScreen`              |                                                                           2.00% | 0.897 |  0.94% | 0.0832 |
| `weapon-screen-ascend`                 | `WeaponScreen`              |                                                                           1.86% | 0.827 |  0.85% | 0.0741 |
| `weapon-screen-at-cap`                 | `WeaponScreen`              |  pending: the recording zooms over the state, so no whole-screen frame shows it |       |        |        |
| `weapon-screen-many-fodder`            | `WeaponScreen`              |                                      pending: no screenshot of this variant yet |       |        |        |
| `weapon-screen-rank-five`              | `WeaponScreen`              |                                      pending: no screenshot of this variant yet |       |        |        |
| `weapon-screen-refine`                 | `WeaponScreen`              |                                                                           2.40% | 0.941 |  0.59% | 0.0875 |
| `weapon-screen-two-star`               | `WeaponScreen`              |                                      pending: no screenshot of this variant yet |       |        |        |
| `windrise-statue-day`                  | `WorldScreen`               |                                                                          25.98% | 0.317 | 26.36% | 0.7570 |
| `wish-screen`                          | `WishScreen`                |                                                                           9.02% | 0.627 |  6.18% | 0.2759 |
| `world-level-dialog`                   | `MenuWorldLevelDialog`      |                                                                           5.74% | 0.864 |  1.72% | 0.1914 |
| `world-level-dialog-lowered`           | `MenuWorldLevelDialog`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `world-realm-placement-editor`         | `WorldRealmPlacementEditor` |                                        pending: no screenshot of the screen yet |       |        |        |
| `world-realm-placement-editor-at-load` | `WorldRealmPlacementEditor` |                                      pending: no screenshot of this variant yet |       |        |        |

## Layers

Each scene's shot scored again over each family of its parts, as the witness's part target lays them at the
reference's view, and over the sky, within the region its row above scores, so its frame is that row: its share of
the region, the CIELab distance between its mean colour and the reference's, and its tone and FLIP, so a family
drawn away from the reference shows on its own row.

| Layer                                  | Coverage | Colour |   Tone |   FLIP |
| :------------------------------------- | -------: | -----: | -----: | -----: |
| `court-of-fontaine-location/frame`     |   100.0% |  15.37 | 16.61% | 0.6791 |
| `court-of-fontaine-location/sky`       |   100.0% |  15.37 | 16.61% | 0.6791 |
| `everfrozen-earth-location/frame`      |   100.0% |  25.24 | 19.17% | 0.6961 |
| `everfrozen-earth-location/sky`        |   100.0% |  25.24 | 19.17% | 0.6961 |
| `inazuma-city-location/frame`          |   100.0% |  12.18 | 16.73% | 0.6035 |
| `inazuma-city-location/sky`            |   100.0% |  12.18 | 16.73% | 0.6035 |
| `liyue-harbor-location/frame`          |   100.0% |  10.56 | 17.24% | 0.6757 |
| `liyue-harbor-location/sky`            |   100.0% |  10.56 | 17.24% | 0.6757 |
| `login-dawn-title/frame`               |   100.0% |   7.03 |  7.85% | 0.4432 |
| `login-dawn-title/Door`                |     3.1% |   7.27 |  8.86% | 0.5277 |
| `login-dawn-title/Walkway`             |    12.7% |  10.60 | 10.40% | 0.5904 |
| `login-dawn-title/Bridges`             |     2.3% |  11.17 |  9.49% | 0.5580 |
| `login-dawn-title/Towers`              |    34.8% |  10.70 |  8.95% | 0.5102 |
| `login-dawn-title/sky`                 |    47.1% |   4.62 |  6.20% | 0.3428 |
| `login-day-title/frame`                |   100.0% |   4.48 | 10.42% | 0.4841 |
| `login-day-title/Door`                 |     3.5% |   4.99 |  5.80% | 0.4497 |
| `login-day-title/Walkway`              |     7.9% |   8.36 | 10.44% | 0.5153 |
| `login-day-title/Bridges`              |     1.5% |   5.34 |  5.16% | 0.4261 |
| `login-day-title/Towers`               |    54.8% |   5.78 | 12.33% | 0.5517 |
| `login-day-title/sky`                  |    32.4% |   3.73 |  7.94% | 0.3688 |
| `login-door/frame`                     |   100.0% |   9.09 | 11.04% | 0.5123 |
| `login-door/Door`                      |    13.9% |  24.41 | 15.84% | 0.7372 |
| `login-door/Walkway`                   |    20.2% |  14.81 | 10.15% | 0.5800 |
| `login-door/Bridges`                   |     5.8% |   4.69 |  5.79% | 0.3936 |
| `login-door/Towers`                    |    26.3% |   2.82 |  8.80% | 0.4674 |
| `login-door/sky`                       |    33.9% |  10.80 | 12.22% | 0.4346 |
| `login-door-recording/frame`           |   100.0% |   7.49 | 12.37% | 0.6008 |
| `login-door-recording/Door`            |     4.3% |  30.98 | 17.09% | 0.7696 |
| `login-door-recording/Walkway`         |     6.9% |  21.16 |  9.43% | 0.7027 |
| `login-door-recording/Bridges`         |     3.9% |   9.63 | 12.55% | 0.5942 |
| `login-door-recording/Towers`          |    35.4% |   9.28 | 13.04% | 0.6371 |
| `login-door-recording/sky`             |    49.5% |   4.67 | 11.88% | 0.5463 |
| `login-door-session/frame`             |   100.0% |   0.95 |  8.42% | 0.4568 |
| `login-door-session/Door`              |     3.9% |   8.69 |  9.98% | 0.6170 |
| `login-door-session/Walkway`           |     4.6% |  34.95 | 14.50% | 0.7116 |
| `login-door-session/Bridges`           |     1.8% |  11.62 |  5.64% | 0.4908 |
| `login-door-session/Towers`            |    52.6% |   4.12 |  7.55% | 0.4265 |
| `login-door-session/sky`               |    37.1% |   5.10 |  8.88% | 0.4499 |
| `login-night-title/frame`              |   100.0% |   5.28 |  7.01% | 0.3917 |
| `login-night-title/Door`               |     3.1% |  17.94 |  6.96% | 0.5185 |
| `login-night-title/Walkway`            |     9.2% |  26.19 | 12.67% | 0.6007 |
| `login-night-title/Bridges`            |     2.3% |  18.13 |  7.64% | 0.5124 |
| `login-night-title/Towers`             |    37.0% |   9.68 |  7.15% | 0.4120 |
| `login-night-title/sky`                |    48.3% |   6.40 |  5.80% | 0.3223 |
| `mondstadt-city-location/frame`        |   100.0% |  17.86 | 20.87% | 0.6846 |
| `mondstadt-city-location/sky`          |   100.0% |  17.86 | 20.87% | 0.6846 |
| `nasha-town-location/frame`            |   100.0% |  21.40 | 27.56% | 0.7918 |
| `nasha-town-location/sky`              |   100.0% |  21.40 | 27.56% | 0.7918 |
| `people-of-the-springs-location/frame` |   100.0% |  16.47 | 17.64% | 0.7110 |
| `people-of-the-springs-location/sky`   |   100.0% |  16.47 | 17.64% | 0.7110 |
| `sumeru-city-location/frame`           |   100.0% |  14.45 | 21.33% | 0.6945 |
| `sumeru-city-location/sky`             |   100.0% |  14.45 | 21.33% | 0.6945 |
| `windrise-statue-day/frame`            |   100.0% |  25.89 | 26.36% | 0.7570 |
| `windrise-statue-day/Statue`           |     0.8% |  36.96 | 14.37% | 0.6789 |
| `windrise-statue-day/Oak`              |    32.5% |  24.72 | 25.16% | 0.7256 |
| `windrise-statue-day/Paving`           |     0.5% |  44.08 | 14.29% | 0.7552 |
| `windrise-statue-day/Ground`           |    58.8% |  29.90 | 25.32% | 0.7613 |
| `windrise-statue-day/sky`              |     7.4% |  41.86 | 41.92% | 0.8691 |
