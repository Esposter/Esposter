<script setup lang="ts">
import { DungeonsKeys } from "#shared/generated/hostedAssetKeys/dungeonsKeys";
import { SceneKey } from "#src/models/dungeons/keys/SceneKey";
import { playDungeonsBackgroundMusic } from "#src/services/dungeons/sound/playDungeonsBackgroundMusic";
import { useControlsStore } from "#src/store/dungeons/controls";
import { useSettingsSceneStore } from "#src/store/dungeons/settings/scene";

const controlsStore = useControlsStore();
const { controls } = storeToRefs(controlsStore);
const settingsSceneStore = useSettingsSceneStore();
const { onPlayerInput, restSettingsCursor } = settingsSceneStore;
</script>

<template>
  <DungeonsScene
    :scene-key="SceneKey.Settings"
    @create="(scene) => {
      restSettingsCursor();
      playDungeonsBackgroundMusic(scene, DungeonsKeys.ThirdPartyXDeviruchiTitleTheme);
    }"
    @update="(scene, _time, delta) => onPlayerInput(scene, controls.getInput(true), controls.getInput(), delta)"
  >
    <DungeonsSettingsContainer />
  </DungeonsScene>
</template>
