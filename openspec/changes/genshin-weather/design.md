# Weather

The weathers, the blend between them, their particles and splashes, the lightning, the sandstorm's haze, the wetness, each area's weathers, the turn through them and the cities that hold clear are built: see [weather](../../specs/genshin/weather/design.md). What remains is what needs the game's data.

## Decisions

- **A weather's sky colours are the game's.** The game's environment scripts hold each weather's sky, cloud, light and fog colours by the hour beside the clear day's, so the inventory names those fields first, and each weather's colours are read from them rather than solved off recordings.
- **An area's weather turns on the game's own schedule.** Regular weather changes over time while special climates hold one weather. How long a weather lasts is in no table read so far, so the interval stays the provisional `AREA_WEATHER_CHANGE_SECONDS` until a recording measures it. The game's own weather data for an area holds which weathers it turns between and at what weights, and replaces the built stand-in, which drew each change from the standard chain for every area alike, its own chain read in the next step; each change blends as the built blend does.
- **The turn is the game's own chain of weathers.** `WeatherTemplateExcelConfigData` (AnimeGameData) gives each template a row per climate of weights for the next one, and `WeatherExcelConfigData` files the open world's weather areas under its templates. `Weather_Standard`, the regular areas', reads: from sunny, sunny 50, cloudy 25, rain 2, thunderstorm 1; from cloudy, sunny 40, cloudy 60, rain 4, thunderstorm 4; from rain, sunny 20, cloudy 20; from a thunderstorm, sunny 20, cloudy 30; and snow and mist name none, so they hold. The weights are normalised over the row, so rain always clears at its next turn. Sunny is the world's Clear, mist its Fog. An area turns only among its own catalogue weathers, a row's weights for any other dropped, and a row left empty holds. `Weather_City` sends every climate to sunny, which is the game's own reason cities never rain. The turn's interval, `AREA_WEATHER_CHANGE_SECONDS`, is already built and owned by the [weather](../../specs/genshin/weather/design.md) page, so this change does not own it.
- **An area's template is the template of the weather area covering it, and no published table says which that is.** Each `WeatherExcelConfigData` row is a weather area: its template, its default climate, its environment profile, a priority for where two overlap and, for some, a height cap. No row has an outline or a world area. Its `areaID` is the weather area's own id, not `WorldAreaConfigData`'s `areaID1`, which only a handful of rows share by chance. A profile's name ("ESP_Md_General", "ESP_Ly_General") names a nation and never an area. So neither a join by id nor one by name holds. Nothing else in the dump links the two either. Its area, scene, map, tag and audio tables name no weather area. Its binary output's world areas ("Scene/WorldArea"), level areas ("Scene/LevelLayout"), level-design polygons and climates ("Climate/ConfigClimate") carry no weather. Which weather area covers a place is held in the client's own scene, which waits on the user; the installed client's assets were searched for it, see "Searched for the outlines" under Still to build. Until it is read, every area turns by the standard chain over its catalogue weathers.

## Still to build

1. **Each area's template**, once the weather areas' outlines are read from the client's scene. `WeatherExcelConfigData` is in the dump at the install's build, so it is read from there with no fetch step. Each catalogue area takes the template of the weather area covering it, and an area whose template is not `Weather_Standard` gets its own rows. This waits on the outlines, since they are in no published table.

**Searched for the outlines, none found.** A weather area's profile is an environment profile, `ESP_Md_General` for Mondstadt's wild areas. No shape was found in the client's assets by any of the following, searched in this order:

- **The asset map**, `{data-root}/genshin-parity/extracted/maps/index.tsv`, its `MonoBehaviour`, `Mesh` and `TextAsset` names for weather, climate, enviro, zone, volume and area. The matches are timeline tracks (`EnviroSystemTrackClip`, `WeatherControllerClip`, `WeatherControllerV2Track`), weather presets (`Weather_*`), streaming cells (`BigWorld_X_Y`, `BigWorld_X_Y_Index`) and the Mondstadt volumes `Volume_Md65_*`, several dozen objects that share script `-3749557831427214576` and carry no area id in their names.
- **The raw `MonoBehaviour` exports** of blocks `00/10418262.blk` (the Mondstadt environment, its `EnviroProfile` objects), `00/00815597.blk`, `00/13842781.blk`, `00/11755697.blk` and `00/00010731.blk` (the streaming cells and their index), exported with AnimeStudio's `--game GI --types MonoBehaviour --export_type Raw --group_assets BySource`. No object's pointer holds `ESP_Md_General`'s path id, `-7307445535684156698`, and its name is text only in its three profile objects.
- **The scene's Lua**, `Lua/Scene/3/scene3.lua` and `scene3_dummy_points.lua`, read from `{data-root}/genshin-parity/extracted/scene-groups-probe/`. Their strings name the scene's config, blocks, routes and dummy points, and no weather or region shape.
- **The scene's binary output** in block `00/24230448.blk`. Its objects are named by the path digest, `getPathHash` in `scripts/src/services/genshinAssets/shared/getPathHash.ts`, of `Data/_BinOutput/<directory>/<file>` with no extension: the `BinOutput/...` form with `.json` matches nothing. The names hashed under `Scene/WeatherArea`, `Scene/Weather`, `Scene/Climate`, `Scene/Volume`, `Scene/Region`, `Scene/Zone`, `Scene/LevelLayout`, `Weather/ConfigWeather` and `Climate/ConfigClimate`, and a few dozen more, resolve only to `scene3_point`, `scene3_npcborn`, `scene3_worldArea`, `scene3_levelLayout` and `Climate/ConfigClimate`. None is a weather area's.

Read, and not a source for this: the windrise environment reference, `{data-root}/genshin-parity/references/windrise-environment/README.md`, reads the weather areas' shapes as the server's gadgets, not the client's, which disagrees with the premise of this change: that question comes first.

Not read: the fields of the `Volume_Md65_*` objects (raw, with no field names) and the `Level_WindZone*_BSM_*` text assets.

## Deferred compute

- **Each weather's colours.** From the environment scripts' fields once the inventory names them, each weather's colours by the hour, fitted into `WEATHER_SETTINGS_MAP`.
- **The particles' and splashes' look.** Density, streak length and speed, colour, and the splashes' size, life and count, matched to a recording of each weather by their statistics and never pixel for pixel.
- **The blend and the lightning.** How long a change takes, read off a recording of the weather turning; how often a thunderstorm strikes, its flash's pulses and colour, and its bolt's shape and distance, read off a recording of one; and the sandstorm's haze colour, off a recording of the Desert of Hadramaveth's storm.
- **The areas' weather.** The catalogue's weathers per area are the wiki's; the game's own area and weather data replace them where the inventory finds it, Snezhnaya's first, which the wiki does not give. The turn's change interval is the stand-in until a recording of an area's weather changing over minutes settles it, and the order of an area whose template is not `Weather_Standard` or `Weather_City` until its own rows are read; the standard and city chains are the game's, as the Decisions read them.

## Key files

| File                                                                      | Role                                                                       |
| :------------------------------------------------------------------------ | :------------------------------------------------------------------------- |
| `packages/genshin-engine/src/atmosphere/constants.ts`                     | The weather settings and looks still to be fitted                          |
| `packages/genshin-world/src/data/catalogue.json`                          | Each area's weathers, the wiki's until the game's are read                 |
| `packages/genshin-world/src/composables/world/windrise/useAreaWeather.ts` | The turn through an area's weathers, each area's template's rows once read |

## Sources

- [Weather](https://genshin-impact.fandom.com/wiki/Weather), Genshin Impact Wiki: regular weather changing over time, special climates holding one weather, and no rain in cities.

## Reference

- `world-weather-turn.mkv` — found on YouTube at https://www.youtube.com/watch?v=MjM6WR-9ijs, 144–175 s (`captures/world-weather-turn.mkv`): a thunderstorm over a grassy hill clearing to sun on a fixed camera with no HUD, 1280 by 720 at 29.97 frames a second, rain to about 8 s and clear from about 16 s.
- `world-weather-schedule.mkv` — an open-world area with several weathers, its clock in view, held for ten minutes at 1080 high, so each change of its weather and how long each holds are read off it; the area's turn interval is settled by it ([weather](../../specs/genshin/weather/design.md)). On the wiki and YouTube, none found.
- `world-rain.mkv` — rain falling on the open world, the camera still, 20 seconds at most; the particles' and splashes' density, streak and ring looks are matched to it. On the wiki and YouTube, none found.
- `world-snow.mkv` — snow falling on Dragonspine or Snezhnaya, the camera still, 20 seconds at most; the flakes' density, drift and size are matched to it. Partly found: the wiki's `File:Snezhnaya.png`; still sought: drift needs motion; a still gives the flakes' sparse density only, and the size is not legible at this scale.
