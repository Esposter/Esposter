<script setup lang="ts">
import { PlayerSpecialInput } from "#src/models/dungeons/UI/input/PlayerSpecialInput";
import { DIALOG_DEPTH, DIALOG_HEIGHT, DIALOG_WIDTH } from "#src/services/dungeons/scene/world/constants";
import { PANEL_BORDER_COLOR, PANEL_FILL_COLOR } from "#src/services/dungeons/UI/constants";
import { useControlsStore } from "#src/store/dungeons/controls";
import { useWorldDialogStore } from "#src/store/dungeons/world/dialog";
import { Input } from "phaser";
import { Container, Rectangle } from "vue-phaserjs";

const controlsStore = useControlsStore();
const { controls } = storeToRefs(controlsStore);
const worldDialogStore = useWorldDialogStore();
const { dialogMessage, dialogPosition, isDialogVisible } = storeToRefs(worldDialogStore);
</script>

<template>
  <Container
    :configuration="{ visible: isDialogVisible, x: dialogPosition?.x, y: dialogPosition?.y, depth: DIALOG_DEPTH }"
  >
    <Rectangle
      :configuration="{
        origin: 0,
        width: DIALOG_WIDTH,
        height: DIALOG_HEIGHT,
        fillColor: PANEL_FILL_COLOR,
        strokeStyle: [8, PANEL_BORDER_COLOR],
      }"
      @[`${Input.Events.GAMEOBJECT_POINTER_UP}`]="controls.setInput(PlayerSpecialInput.Confirm)"
    />
    <DungeonsWorldDialogText :dialog-message />
    <DungeonsUIInputPromptCursor :y="DIALOG_HEIGHT - 24" :scale="1.25" />
  </Container>
</template>
