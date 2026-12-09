import type { Talk } from "#src/models/dialogue/Talk";
import type { HomeRealmToggleOptions } from "#src/models/home/HomeRealmToggleOptions";
import type { Interactable } from "#src/models/interaction/Interactable";
import type { InteractionPrompts } from "#src/models/interaction/InteractionPrompts";
import type { FrostbearingTreePlace } from "#src/models/offering/FrostbearingTreePlace";
import type { OfferingKind } from "#src/models/offering/OfferingKind";
import type { OfferingLevel } from "#src/models/offering/OfferingLevel";
import type { OfferingProgressSave } from "#src/models/offering/OfferingProgressSave";
import type { QuestRewardItem } from "#src/models/quest/QuestRewardItem";
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { Resident } from "#src/models/world/Resident";
import type { WorldDrop } from "#src/models/world/WorldDrop";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";
import type { InputState } from "genshin-engine";
import type { Object3D } from "three";
import type { Ref } from "vue";

// What using a prompted interactable does, joined from the world's features: the places and state each kind of
// Interactable is looked up in, the screen it opens and what it opens that screen on, and the action each feature takes
// Its interactable by
export interface WorldInteractionDispatchOptions {
  characterBody: Object3D;
  checkIsFishingPoint: (id: string) => boolean;
  claimKatheryneBonus: () => void;
  frostbearingTreeLevels: readonly OfferingLevel[];
  frostbearingTreePlaces: readonly FrostbearingTreePlace[];
  getGameClockMinutes: () => number | undefined;
  getMemberMaxHealth: (characterId: number) => number | undefined;
  getResidents: () => Resident[];
  getTalkDuelGameId: (talkId: string) => number | undefined;
  grantRewards: (rewards: QuestRewardItem[]) => void;
  inputState: InputState;
  interactionPrompts: Readonly<Ref<InteractionPrompts>>;
  offeringLandmarks: Readonly<Ref<readonly OfferingLandmark[]>>;
  offeringProgressMap: Readonly<Ref<ReadonlyMap<string, OfferingProgressSave>>>;
  offerOffering: (offeringKind: OfferingKind, source: Pick<WorldDrop, "id" | "position">) => void;
  openAbyssEntrance: () => void;
  openDomain: (landmark: DomainEntranceLandmark) => void;
  openDomainTreeClaim: (now: Temporal.Instant) => void;
  openFishingPoint: (id: string) => void;
  openOutcropClaim: (placeId: number, now: Temporal.Instant) => void;
  openShrineById: (shrineId: string) => void;
  openTrounceBlossomClaim: (spawnKey: string, now: Temporal.Instant) => void;
  random: () => number;
  readInteraction: (inputState: InputState, frameSeconds: number) => Interactable | undefined;
  talk: Ref<Talk | undefined>;
  talkDuelGameId: Ref<number | undefined>;
  talkMap: Readonly<Ref<ReadonlyMap<string, Talk>>>;
  toggleHomeRealm: (options: HomeRealmToggleOptions) => void;
  trounceBlossoms: Readonly<Ref<ReadonlyMap<string, unknown>>>;
  unlockedDomainEntrances: Readonly<Ref<readonly DomainEntranceLandmark[]>>;
}
