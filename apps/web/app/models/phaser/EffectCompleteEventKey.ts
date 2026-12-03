import type { NpcId } from "#shared/generated/tiled/propertyTypes/enum/NpcId";
import type { EFFECT_COMPLETE_EVENT_KEY_SUFFIX } from "#src/services/phaser/constants";
import type { ID_SEPARATOR } from "@esposter/shared";

// The name an NPC's effects-complete event is emitted and listened under
export type EffectCompleteEventKey = `${NpcId}${typeof ID_SEPARATOR}${typeof EFFECT_COMPLETE_EVENT_KEY_SUFFIX}`;
