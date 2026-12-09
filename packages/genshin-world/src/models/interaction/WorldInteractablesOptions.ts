import type { CraftingBenchPlace } from "#src/models/crafting/CraftingBenchPlace";
import type { FishingPointPlace } from "#src/models/fishing/FishingPointPlace";
import type { HomeRealmVisit } from "#src/models/home/HomeRealmVisit";
import type { Interactable } from "#src/models/interaction/Interactable";
import type { FrostbearingTreePlace } from "#src/models/offering/FrostbearingTreePlace";
import type { SceneGroupPlace } from "#src/models/sceneGroup/SceneGroupPlace";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";
import type { Input, InputState } from "genshin-engine";
import type { Object3D } from "three";
import type { Ref } from "vue";

// What the world's prompts are offered from: the prompts each source of the world already holds, and the places and
// State of the rest, which the prompt list is joined from, and the body whose reach they are read in
export interface WorldInteractablesOptions {
  blacksmithPlace: Readonly<Ref<SceneGroupPlace | undefined>>;
  characterBody: Object3D;
  craftingBenchPlace: CraftingBenchPlace;
  domainArena: Readonly<Ref<{ center: { x: number; z: number } } | undefined>>;
  fishingPointPlaces: Readonly<Ref<FishingPointPlace[]>>;
  frostbearingTreePlaces: readonly FrostbearingTreePlace[];
  getMemberMaxHealth: (characterId: number) => number | undefined;
  homePotPoint: Readonly<Ref<{ x: number; z: number } | undefined>>;
  homeRealmVisit: Readonly<Ref<HomeRealmVisit | undefined>>;
  input: Input;
  inputState: InputState;
  isDomainTreeRaised: Readonly<Ref<boolean>>;
  isFishingOpen: Readonly<Ref<boolean>>;
  offeringInteractables: Readonly<Ref<Interactable[]>>;
  outcropInteractables: Readonly<Ref<Interactable[]>>;
  residentInteractables: Readonly<Ref<Interactable[]>>;
  shrineInteractables: Readonly<Ref<Interactable[]>>;
  trounceBlossomInteractables: Readonly<Ref<Interactable[]>>;
  unlockedDomainEntrances: Readonly<Ref<DomainEntranceLandmark[]>>;
}
