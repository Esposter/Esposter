# Parity scores

Every reference's last `pnpm -C scripts genshin:parity compare`, which rewrites its own row (`--all` rewrites them
all). The mean difference, the tone and FLIP's perceptual error run from 0 (identical) up; the shape is the share of
the reference's edges the shot shares, 1 identical. Commit it with the change that moved it, as a bench's report is
committed.

| Reference                              | Screen                      |                                                                 Mean difference | Shape |   Tone |   FLIP |
| :------------------------------------- | :-------------------------- | ------------------------------------------------------------------------------: | ----: | -----: | -----: |
| `achievement-screen`                   | `AchievementScreen`         |                                                                           3.56% | 0.919 |  1.29% | 0.1612 |
| `archive-screen`                       | `ArchiveScreen`             |                                                                           8.72% | 0.962 |  1.22% | 0.3069 |
| `character-artifacts`                  | `CharacterScreen`           |                                                                           2.86% | 0.924 |  0.89% | 0.1220 |
| `character-artifacts-tabs`             | `CharacterScreen`           |                                                                           0.88% | 0.976 |  0.32% | 0.0474 |
| `character-attributes`                 | `CharacterScreen`           |                                                                           1.57% | 0.979 |  0.55% | 0.0670 |
| `character-attributes-panel`           | `CharacterScreen`           |                                                                           2.94% | 0.944 |  1.54% | 0.1428 |
| `character-attributes-tabs`            | `CharacterScreen`           |                                                                           0.97% | 0.985 |  0.34% | 0.0441 |
| `character-attributes-top`             | `CharacterScreen`           |                                                                           6.15% | 0.846 |  2.14% | 0.2645 |
| `character-constellation`              | `CharacterScreen`           |                                                                           1.88% | 0.905 |  0.88% | 0.0746 |
| `character-constellation-tabs`         | `CharacterScreen`           |                                                                           1.31% | 0.979 |  0.44% | 0.0478 |
| `character-talents`                    | `CharacterScreen`           |                                                                           1.97% | 0.918 |  0.71% | 0.0830 |
| `character-talents-tabs`               | `CharacterScreen`           |                                                                           0.89% | 0.978 |  0.28% | 0.0466 |
| `character-weapons`                    | `CharacterScreen`           |                                                                           2.53% | 0.954 |  0.80% | 0.1003 |
| `character-weapons-tabs`               | `CharacterScreen`           |                                                                           0.89% | 0.976 |  0.30% | 0.0453 |
| `cooking-screen`                       | `CookingScreen`             |                                                                           1.17% | 0.938 |  0.53% | 0.0540 |
| `court-of-fontaine-location`           | `WorldScreen`               |                                                                          20.46% | 0.420 | 15.45% | 0.6914 |
| `crafting-strongbox`                   | `CraftingStrongbox`         |                                        pending: no screenshot of the screen yet |       |        |        |
| `crafting-table`                       | `CraftingScreen`            |                                           pending: its recording is not on disk |       |        |        |
| `dialogue-choices-line`                | `DialogueTalk`              |                                                                           8.70% | 0.925 |  1.94% | 0.2502 |
| `dialogue-choices-replies`             | `DialogueTalk`              |                                                                          13.02% | 0.856 |  8.34% | 0.4185 |
| `dialogue-choices-speaker`             | `DialogueTalk`              |                                                                           6.37% | 0.798 |  4.63% | 0.2878 |
| `dialogue-line`                        | `DialogueTalk`              |                                                                           8.52% | 0.987 |  1.64% | 0.2789 |
| `dialogue-paimon-line`                 | `DialogueTalk`              |                                                                           8.56% | 0.962 |  1.36% | 0.2339 |
| `everfrozen-earth-location`            | `WorldScreen`               |                                                                           4.69% | 0.617 |  3.48% | 0.2551 |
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
| `hud-paimon-button`                    | `HudScreen`                 |                                                                           1.63% | 0.917 |  3.67% | 0.0940 |
| `hud-stamina-climb`                    | `HudScreen`                 |                                                                           0.62% | 0.787 |  0.75% | 0.0629 |
| `hud-world-keys`                       | `HudScreen`                 |                                                                           2.05% | 0.983 |  1.52% | 0.1299 |
| `hud-world-pickup`                     | `HudScreen`                 |                                                                           3.08% | 0.866 |  1.75% | 0.1345 |
| `inazuma-city-location`                | `WorldScreen`               |                                                                          19.83% | 0.385 | 17.39% | 0.6612 |
| `interaction-prompts-jueyun-chili`     | `InteractionPromptList`     |                                                                           4.63% | 0.954 |  1.79% | 0.2034 |
| `interaction-prompts-pickup`           | `InteractionPromptList`     |                                                                           5.07% | 0.937 |  2.64% | 0.2181 |
| `inventory-food`                       | `InventoryScreen`           |                                                                           3.00% | 0.994 |  1.96% | 0.1851 |
| `inventory-weapons`                    | `InventoryScreen`           |                                                                           5.38% | 0.855 |  2.06% | 0.2405 |
| `liyue-harbor-location`                | `WorldScreen`               |                                                                          20.75% | 0.287 | 18.42% | 0.7145 |
| `loading-startup`                      | `LoadingStartup`            |                                                                           0.03% | 0.988 |  0.00% | 0.0013 |
| `loading-teleport`                     | `LoadingTeleport`           |                                                                           1.98% | 0.999 |  0.21% | 0.0732 |
| `login-dawn-title`                     | `LoginScreen`               |                                                                          10.83% | 0.460 |  7.81% | 0.4328 |
| `login-day-title`                      | `LoginScreen`               |                                                                          12.92% | 0.337 |  9.96% | 0.4662 |
| `login-door`                           | `LoginScreen`               |                                                                          12.13% | 0.227 | 10.05% | 0.4758 |
| `login-door-recording`                 | `LoginScreen`               |                                                                          16.73% | 0.338 | 12.26% | 0.5918 |
| `login-door-session`                   | `LoginScreen`               |                                                                          11.82% | 0.375 |  8.05% | 0.4462 |
| `login-interface-arriving`             | `LoginInterface`            |                                      pending: no screenshot of this variant yet |       |        |        |
| `login-interface-door`                 | `LoginInterface`            |                                                                           0.46% | 0.992 |  0.20% | 0.0381 |
| `login-interface-door-mainland`        | `LoginInterface`            |                                                                           0.57% | 0.975 |  0.38% | 0.0288 |
| `login-interface-downloading`          | `LoginInterface`            | pending: its only frame is 21:9, which compare stretches the 16:9 shot to match |       |        |        |
| `login-interface-loading`              | `LoginInterface`            |                                                                           0.28% | 0.994 |  0.13% | 0.0250 |
| `login-interface-loading-game`         | `LoginInterface`            |                                      pending: no screenshot of this variant yet |       |        |        |
| `login-interface-mainland-rating`      | `LoginInterface`            |                                                                           3.01% | 0.992 |  2.34% | 0.1915 |
| `login-interface-title`                | `LoginInterface`            |                                                                           0.36% | 0.996 |  0.24% | 0.0158 |
| `login-night-title`                    | `LoginScreen`               |                                                                           8.33% | 0.386 |  6.31% | 0.3620 |
| `login-screen-dusk`                    | `LoginScreen`               |                                                                          18.23% | 0.378 | 13.36% | 0.6294 |
| `mail-screen`                          | `MailScreen`                |                                                                           4.96% | 0.659 |  3.12% | 0.2035 |
| `map-overlay-galesong`                 | `MapOverlay`                |                                                                           5.69% | 0.751 | 25.53% | 0.4888 |
| `map-overlay-jueyun`                   | `MapOverlay`                |                                                                          23.72% | 0.586 | 17.17% | 0.7889 |
| `menu-exit-hover`                      | `MenuExit`                  |                                                                           1.69% | 0.999 |  1.32% | 0.1237 |
| `menu-exit-pressed`                    | `MenuExit`                  |                                                                           1.59% | 0.996 |  1.29% | 0.1233 |
| `menu-paimon-disabled`                 | `MenuPaimon`                |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-paimon-hover`                    | `MenuPaimon`                |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-paimon-pressed`                  | `MenuPaimon`                |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-time`                            | `MenuTime`                  |                                                                           0.71% | 0.863 |  1.92% | 0.0316 |
| `menu-world-level-prompt`              | `MenuWorldLevelPrompt`      |                                        pending: no screenshot of the screen yet |       |        |        |
| `menu-world-level-prompt-hover`        | `MenuWorldLevelPrompt`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-world-level-prompt-pressed`      | `MenuWorldLevelPrompt`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `menu-world-level-prompt-revert`       | `MenuWorldLevelPrompt`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `mondstadt-city-location`              | `WorldScreen`               |                                                                          24.14% | 0.345 | 21.58% | 0.7306 |
| `nasha-town-location`                  | `WorldScreen`               |                                                                          28.77% | 0.331 | 22.42% | 0.7653 |
| `paimon-menu`                          | `MenuPaimon`                |                                                                           3.73% | 0.930 |  1.92% | 0.2058 |
| `paimons-bargains-screen`              | `PaimonsBargainsScreen`     |                                                                           5.96% | 0.735 |  3.25% | 0.2717 |
| `party-screen`                         | `PartyScreen`               |                                                                           4.26% | 0.366 |  2.51% | 0.1582 |
| `people-of-the-springs-location`       | `WorldScreen`               |                                                                          23.77% | 0.449 | 18.42% | 0.7351 |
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
| `sumeru-city-location`                 | `WorldScreen`               |                                                                          23.08% | 0.391 | 18.86% | 0.6991 |
| `title-splash`                         | `SplashTitle`               |                                                                           0.20% | 1.000 |  0.01% | 0.0089 |
| `title-splash-mainland`                | `SplashTitle`               |                                                                           1.89% | 0.991 |  0.89% | 0.0807 |
| `weapon-screen`                        | `WeaponScreen`              |                                                                           1.90% | 0.962 |  0.64% | 0.0820 |
| `weapon-screen-ascend`                 | `WeaponScreen`              |                                                                           2.36% | 0.776 |  1.18% | 0.0878 |
| `weapon-screen-at-cap`                 | `WeaponScreen`              |  pending: the recording zooms over the state, so no whole-screen frame shows it |       |        |        |
| `weapon-screen-many-fodder`            | `WeaponScreen`              |                                      pending: no screenshot of this variant yet |       |        |        |
| `weapon-screen-rank-five`              | `WeaponScreen`              |                                      pending: no screenshot of this variant yet |       |        |        |
| `weapon-screen-refine`                 | `WeaponScreen`              |                                                                           2.88% | 0.886 |  0.96% | 0.1008 |
| `weapon-screen-two-star`               | `WeaponScreen`              |                                      pending: no screenshot of this variant yet |       |        |        |
| `windrise-statue-day`                  | `WorldScreen`               |                                                                          26.84% | 0.314 | 27.15% | 0.7657 |
| `wish-screen`                          | `WishScreen`                |                                                                           9.02% | 0.627 |  6.18% | 0.2759 |
| `world-level-dialog`                   | `MenuWorldLevelDialog`      |                                                                           5.74% | 0.864 |  1.72% | 0.1914 |
| `world-level-dialog-lowered`           | `MenuWorldLevelDialog`      |                                      pending: no screenshot of this variant yet |       |        |        |
| `world-realm-placement-editor`         | `WorldRealmPlacementEditor` |                                        pending: no screenshot of the screen yet |       |        |        |
| `world-realm-placement-editor-at-load` | `WorldRealmPlacementEditor` |                                      pending: no screenshot of this variant yet |       |        |        |
| `zapolyarny-palace-location`           | `WorldScreen`               |                                                                           7.65% | 0.704 |  4.70% | 0.3514 |

## Layers

Each scene's shot scored again over each family of its parts, as the witness's part target lays them at the
reference's view, and over the sky, within the region its row above scores, so its frame is that row: its share of
the region, the CIELab distance between its mean colour and the reference's, and its tone and FLIP, so a family
drawn away from the reference shows on its own row.

| Layer                                  | Coverage | Colour |   Tone |   FLIP |
| :------------------------------------- | -------: | -----: | -----: | -----: |
| `court-of-fontaine-location/frame`     |   100.0% |  14.39 | 15.45% | 0.6914 |
| `court-of-fontaine-location/sky`       |   100.0% |  14.39 | 15.45% | 0.6914 |
| `everfrozen-earth-location/frame`      |   100.0% |  25.24 | 19.17% | 0.6961 |
| `everfrozen-earth-location/sky`        |   100.0% |  25.24 | 19.17% | 0.6961 |
| `inazuma-city-location/frame`          |   100.0% |  12.18 | 16.73% | 0.6035 |
| `inazuma-city-location/sky`            |   100.0% |  12.18 | 16.73% | 0.6035 |
| `liyue-harbor-location/frame`          |   100.0% |   7.76 | 18.42% | 0.7145 |
| `liyue-harbor-location/Buildings`      |     0.0% |  34.93 | 37.91% | 0.8592 |
| `liyue-harbor-location/Ground`         |    14.9% |  11.34 | 23.62% | 0.7756 |
| `liyue-harbor-location/sky`            |    85.1% |   8.30 | 17.51% | 0.7038 |
| `login-dawn-title/frame`               |   100.0% |   4.37 |  7.81% | 0.4328 |
| `login-dawn-title/Door`                |     3.1% |   3.68 |  7.53% | 0.4893 |
| `login-dawn-title/Walkway`             |    12.7% |   3.37 |  9.16% | 0.5640 |
| `login-dawn-title/Bridges`             |     2.3% |   9.74 |  8.57% | 0.5313 |
| `login-dawn-title/Towers`              |    34.8% |   9.45 |  9.23% | 0.4950 |
| `login-dawn-title/sky`                 |    47.1% |   2.48 |  6.39% | 0.3429 |
| `login-day-title/frame`                |   100.0% |   2.78 |  9.96% | 0.4662 |
| `login-day-title/Door`                 |     3.5% |   6.13 |  6.23% | 0.4477 |
| `login-day-title/Walkway`              |     7.9% |   5.42 | 10.72% | 0.4462 |
| `login-day-title/Bridges`              |     1.5% |   2.04 |  3.67% | 0.3960 |
| `login-day-title/Towers`               |    54.8% |   3.72 | 11.85% | 0.5354 |
| `login-day-title/sky`                  |    32.4% |   2.28 |  7.27% | 0.3594 |
| `login-door/frame`                     |   100.0% |   6.52 | 10.05% | 0.4758 |
| `login-door/Door`                      |    13.9% |  15.08 | 13.43% | 0.6441 |
| `login-door/Walkway`                   |    20.2% |   7.13 |  7.57% | 0.4708 |
| `login-door/Bridges`                   |     5.8% |   4.60 |  5.90% | 0.3886 |
| `login-door/Towers`                    |    26.3% |   1.32 |  8.60% | 0.4675 |
| `login-door/sky`                       |    33.9% |  11.19 | 11.97% | 0.4311 |
| `login-door-recording/frame`           |   100.0% |   5.47 | 12.26% | 0.5918 |
| `login-door-recording/Door`            |     4.3% |  25.55 | 16.74% | 0.7105 |
| `login-door-recording/Walkway`         |     6.9% |   2.58 |  5.17% | 0.5494 |
| `login-door-recording/Bridges`         |     3.9% |   8.46 | 12.32% | 0.5811 |
| `login-door-recording/Towers`          |    35.4% |   6.19 | 12.30% | 0.6114 |
| `login-door-recording/sky`             |    49.5% |   5.91 | 12.83% | 0.5741 |
| `login-door-session/frame`             |   100.0% |   1.26 |  8.05% | 0.4462 |
| `login-door-session/Door`              |     3.9% |   8.03 |  9.19% | 0.6056 |
| `login-door-session/Walkway`           |     4.6% |   5.54 |  5.02% | 0.4032 |
| `login-door-session/Bridges`           |     1.8% |  10.95 |  6.20% | 0.4928 |
| `login-door-session/Towers`            |    52.6% |   5.20 |  7.77% | 0.4368 |
| `login-door-session/sky`               |    37.1% |   6.78 |  8.81% | 0.4461 |
| `login-night-title/frame`              |   100.0% |   7.18 |  6.31% | 0.3620 |
| `login-night-title/Door`               |     3.1% |  20.48 |  6.96% | 0.4946 |
| `login-night-title/Walkway`            |     9.2% |   8.53 |  4.40% | 0.3547 |
| `login-night-title/Bridges`            |     2.3% |  16.80 |  7.92% | 0.5129 |
| `login-night-title/Towers`             |    37.0% |  10.28 |  7.52% | 0.4236 |
| `login-night-title/sky`                |    48.3% |   3.41 |  5.64% | 0.3006 |
| `mondstadt-city-location/frame`        |   100.0% |  17.09 | 21.58% | 0.7306 |
| `mondstadt-city-location/Ground`       |    87.1% |  15.76 | 20.23% | 0.7220 |
| `mondstadt-city-location/sky`          |    12.9% |  25.43 | 30.66% | 0.7882 |
| `nasha-town-location/frame`            |   100.0% |  17.85 | 22.42% | 0.7653 |
| `nasha-town-location/sky`              |   100.0% |  17.85 | 22.42% | 0.7653 |
| `people-of-the-springs-location/frame` |   100.0% |  16.47 | 17.64% | 0.7110 |
| `people-of-the-springs-location/sky`   |   100.0% |  16.47 | 17.64% | 0.7110 |
| `sumeru-city-location/frame`           |   100.0% |  14.45 | 21.33% | 0.6945 |
| `sumeru-city-location/sky`             |   100.0% |  14.45 | 21.33% | 0.6945 |
| `windrise-statue-day/frame`            |   100.0% |  25.61 | 27.15% | 0.7657 |
| `windrise-statue-day/Statue`           |     0.8% |  33.50 | 15.75% | 0.7394 |
| `windrise-statue-day/Oak`              |    32.5% |  25.06 | 25.38% | 0.7295 |
| `windrise-statue-day/Paving`           |     0.5% |  46.69 | 16.58% | 0.7713 |
| `windrise-statue-day/Ground`           |    58.8% |  28.69 | 26.42% | 0.7730 |
| `windrise-statue-day/sky`              |     7.4% |  42.22 | 42.73% | 0.8696 |
