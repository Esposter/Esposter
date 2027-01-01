<script setup lang="ts">
import type { CharacterData } from "#src/models/character/CharacterData";
import type { HudFrame } from "#src/models/hud/HudFrame";
import type { HudInterfaceRects } from "#src/models/hud/HudInterfaceRects";
import type { HudMember } from "#src/models/hud/HudMember";
import type { SkillGlyphs } from "#src/models/hud/SkillGlyphs";
import type { InteractionPrompts } from "#src/models/interaction/InteractionPrompts";
import type { MapCamera } from "#src/models/map/MapCamera";
import type { MapPin } from "#src/models/map/MapPin";
import type { OculusPlace } from "#src/models/oculus/OculusPlace";
import type { Party } from "#src/models/party/Party";
import type { Quest } from "#src/models/quest/Quest";
import type { QuestMark } from "#src/models/quest/QuestMark";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { Catalogue } from "#src/models/world/Catalogue";
import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { Input } from "genshin-engine";
import type { GameText } from "genshin-text";
import type { VNode } from "vue";

import HudActions from "#src/components/Hud/Actions/Index.vue";
import HudHealth from "#src/components/Hud/Health/Index.vue";
import HudMinimap from "#src/components/Hud/Minimap/Index.vue";
import HudPaimonButton from "#src/components/Hud/PaimonButton/Index.vue";
import HudParty from "#src/components/Hud/Party/Index.vue";
import HudQuest from "#src/components/Hud/Quest/Index.vue";
import HudQuickSwap from "#src/components/Hud/QuickSwap/Index.vue";
import HudSheerCold from "#src/components/Hud/SheerCold/Index.vue";
import HudShortcuts from "#src/components/Hud/Shortcuts/Index.vue";
import HudSkills from "#src/components/Hud/Skills/Index.vue";
import HudStamina from "#src/components/Hud/Stamina/Index.vue";
import HudStick from "#src/components/Hud/Stick/Index.vue";
import HudTouch from "#src/components/Hud/Touch/Index.vue";
import InteractionPromptList from "#src/components/Interaction/PromptList/Index.vue";
import { HudInterfaceRectName } from "#src/models/hud/HudInterfaceRectName";
import { formatTrialCountdown } from "#src/services/trial/formatTrialCountdown";
import { GameRect, GameScreen } from "genshin-interface";

interface Props {
  camera: MapCamera;
  // The regions and their areas, whose drawn outlines the minimap shows
  catalogue: Catalogue;
  // The deployed team's characters' data, which the team stays hidden without until the stat tables arrive
  characterDataMap?: ReadonlyMap<number, CharacterData> | undefined;
  // The deployed team's skill and burst icons, by character id, each read with its character's kit
  characterIdSkillGlyphsMap: ReadonlyMap<number, SkillGlyphs>;
  // The world's frame: the stamina the meter fills by, where the follow camera's pivot stands, and the world's clock
  frame: HudFrame;
  // The whole cooldown of the equipped gadget, none while no gadget is equipped
  gadgetCooldownSeconds?: number | undefined;
  // The hosted game data's base, which the minimap's land is drawn from
  gameDataBaseUrl: string;
  gameText: GameText;
  input: Input;
  // The prompts beside the character, drawn as a row each beside the centre, absent where the HUD shows no list
  interactionPrompts?: InteractionPrompts | undefined;
  // The HUD's pieces' rects as the game's tree places them, read before the world opens
  interfaceRects: HudInterfaceRects;
  isPaimonMenuLocked: boolean;
  // Whether Z is held long enough to open the quick swap, which the menu is drawn for over the world's centre
  isQuickSwapOpen: boolean;
  // Whether the main pointer is a finger, which has no keys or mouse to move, look and act with, so the touch controls
  // And the touch layout's action buttons are drawn
  isTouch: boolean;
  landmarks: JumpLandmark[];
  // The locked landmarks the minimap marks
  lockedLandmarks: JumpLandmark[];
  // The pins the player placed on the map
  mapPins: readonly MapPin[];
  // The party's stamina pool, which the meter's arc holds whole
  maxStamina: number;
  // The field member's HP, level and cooldowns, hidden until the character on the field is known
  member?: HudMember | undefined;
  // The names the deployed team's text ids cite in the reader's language, which stay blank until they load
  nameTextMap?: Readonly<Record<string, string>> | undefined;
  nearOculusPlaces: OculusPlace[];
  party: Party;
  // Where the navigated objective stands from the character, none while no quest is navigated to or no region in reach
  // Places its objective
  questMark?: QuestMark | undefined;
  // The tracked quest's progress, none for a quest just started
  questProgress?: QuestProgress | undefined;
  // The quests' own words in the reader's language, by the game's text id
  questTextMap: Readonly<Record<string, string>>;
  // The quest on the tracker under the minimap, none while no quest is tracked
  trackedQuest?: Quest | undefined;
  // The name the player chose for the Traveler, which the party shows in place of the game's own, empty while none is
  // Chosen
  travelerName: string;
  // The seconds a character trial's clock has left, none outside a trial
  trialSecondsRemaining?: number | undefined;
}

defineSlots<{
  // The popups drawn beside the centre over the list of prompts, such as a tip or a choice of offers
  prompts?: () => VNode;
}>();
defineProps<Props>();
const emit = defineEmits<{
  "open:menu": [];
  openMap: [];
  // A row of the prompts pressed itself, which acts on it as F acts on the selected row
  press: [id: string];
}>();
</script>

<template>
  <!-- The heads-up display over the world: only the pieces the world backs, each in its place. The Paimon button and
       the minimap in the top left with the quest tracker under them, the shortcuts in the top right, the party down the
       right, the member on the field's health at the bottom's middle, the skill and burst at the bottom right, the
       stamina meter where it places itself, the Sheer Cold gauge across the top, and on a touch screen the stick where
       a thumb lands on the left half, the touch layout's Action buttons beside the skill and burst and the look's drag
       over the right half. Everything between the pieces lets the pointer through to the world, and a press on a piece
       stays the piece's, never reaching the world's input as an attack -->
  <GameScreen class="hud" :is-touch @mousedown.stop>
    <HudTouch v-if="isTouch" :input />
    <HudStick v-if="isTouch" :input :interface-rects />
    <p v-if="trialSecondsRemaining !== undefined" class="trial-countdown">
      {{ formatTrialCountdown(trialSecondsRemaining) }}
    </p>
    <!-- The page as the game's tree under `GrpMainPage` nests it: each piece a `GameRect` placed by its RectTransform
         inside its game parent's -->
    <GameRect #default="{ rect: hudRect }" :rect="interfaceRects[HudInterfaceRectName.MainPage]">
      <GameRect #default="{ rect: mapInfoRect }" :parent="hudRect" :rect="interfaceRects[HudInterfaceRectName.MapInfo]">
        <GameRect :parent="mapInfoRect" :rect="interfaceRects[HudInterfaceRectName.PlayerProfileButton]">
          <HudPaimonButton :disabled="isPaimonMenuLocked" :game-text @press="emit('open:menu')" />
        </GameRect>
        <GameRect
          #default="{ rect: miniMapRect }"
          :parent="mapInfoRect"
          :rect="interfaceRects[HudInterfaceRectName.MiniMap]"
        >
          <HudMinimap
            :camera
            :catalogue
            :game-data-base-url
            :game-text
            :interface-rects
            :landmarks
            :locked-landmarks
            :map-pins
            :near-oculus-places
            :parent="miniMapRect"
            @open="emit('openMap')"
          />
        </GameRect>
      </GameRect>
      <!-- The top right's panel stands in two groups that each fill the page, so the page's rect is its parent's -->
      <GameRect :parent="hudRect" :rect="interfaceRects[HudInterfaceRectName.TopPanel]">
        <HudShortcuts :game-text :input />
      </GameRect>
      <div v-if="trackedQuest" class="quest">
        <HudQuest :game-text :input :mark="questMark" :quest="trackedQuest" :quest-progress :text-map="questTextMap" />
      </div>
      <GameRect
        v-if="characterDataMap"
        :parent="hudRect"
        :rect="interfaceRects[HudInterfaceRectName.TeamButtonContainer]"
      >
        <HudParty :character-data-map :frame :game-text :input :is-touch :name-text-map :party :traveler-name />
      </GameRect>
      <GameRect v-if="member" :parent="hudRect" :rect="interfaceRects[HudInterfaceRectName.HealthBarContainer]">
        <HudHealth :game-text :health="member.health" :level="member.level" :max-health="member.maxHealth" />
      </GameRect>
      <GameRect v-if="isTouch || member" :parent="hudRect" :rect="interfaceRects[HudInterfaceRectName.ActionButtons]">
        <HudActions v-if="isTouch" :game-text :input :weapon-type="member?.weaponType" />
        <HudSkills
          v-if="member"
          :burst-cooldown="member.burstCooldown"
          :burst-cooldown-seconds="member.burstCooldownSeconds"
          :element="member.element"
          :energy="member.energy"
          :energy-cost="member.energyCost"
          :game-text
          :gadget-cooldown="frame.gadgetCooldown"
          :gadget-cooldown-seconds
          :input
          :is-touch
          :skill-cooldown="member.skillCooldown"
          :skill-cooldown-seconds="member.skillCooldownSeconds"
          :skill-glyphs="characterIdSkillGlyphsMap.get(member.characterId)"
        />
      </GameRect>
    </GameRect>
    <HudQuickSwap v-if="isQuickSwapOpen" :game-text />
    <!-- The stamina meter stands on the screen itself rather than in its rect of the tree, which sits at the screen's
         middle, since the recordings show it beside the character wherever the character stands -->
    <HudStamina :frame :game-text :max-stamina />
    <HudSheerCold :frame :game-text />
    <!-- The prompts beside the centre, a row each, under the popups the slot holds -->
    <InteractionPromptList
      v-if="interactionPrompts"
      :interaction-prompts
      :is-touch
      @press="(id) => emit('press', id)"
    />
    <slot name="prompts" />
  </GameScreen>
</template>

<style scoped>
.hud {
  pointer-events: none;
}

/* Provisional: the trial's clock has no rect of its own in the HUD's tree, so it is centred at the top until the
   tree's rect for it is found */
.trial-countdown {
  position: absolute;
  top: calc(var(--unit) * 24);
  left: 50%;
  transform: translateX(-50%);
}

/* Provisional: the quest tracker has no rect of its own in the HUD's tree, so it stays at its measured place under the
   Minimap until the tree's rect for it is found */
.quest {
  position: absolute;
  top: calc(var(--unit) * 250);
  left: calc(var(--canvas-inset) + var(--unit) * 14);
}
</style>
