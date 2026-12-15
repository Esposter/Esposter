# Dungeons

| Unit | Notes |
| --- | --- |
| `apps/web/app/components/Dungeons/World`, `apps/web/app/components/Dungeons/Title`, `apps/web/app/components/Dungeons/MobileJoystick`, `apps/web/app/components/Dungeons/Preloader`, `apps/web/app/components/Dungeons/Scene.vue` | MonsterParty, Title, MobileJoystick, MonsterDetails, Preloader |
| `apps/web/app/services/dungeons/scene` | battle, monsterParty, joystick, title, inventory and the top level |
| `apps/web/app/services/dungeons/animation`, `apps/web/app/services/dungeons/area`, `apps/web/app/services/dungeons/attack`, `apps/web/app/services/dungeons/camera`, `apps/web/app/services/dungeons/chest`, `apps/web/app/services/dungeons/dialog`, `apps/web/app/services/dungeons/direction`, `apps/web/app/services/dungeons/item` | the grid and scene maths, where an index is a coordinate rather than a position |
| `apps/web/app/services/dungeons/monster`, `apps/web/app/services/dungeons/npc`, `apps/web/app/services/dungeons/sound` | the grid and scene maths, where an index is a coordinate rather than a position |
| `apps/web/app/services/dungeons/state`, `apps/web/app/services/dungeons/text`, `apps/web/app/services/dungeons/tilemap` | the grid and scene maths, where an index is a coordinate rather than a position |
| `apps/web/app/services/dungeons/dungeonsLocalSave.ts`, `apps/web/app/services/dungeons/toLocalDungeons.test.ts`, `apps/web/app/services/dungeons/toLocalDungeons.ts` | attack, settings, npc, chest, area |
| `apps/web/app/models/dungeons` | state, direction, attack, theme, item |
