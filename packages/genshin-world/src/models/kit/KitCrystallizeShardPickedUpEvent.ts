import type { KitEventKind } from "#src/models/kit/KitEventKind";
import type { Element } from "#src/models/shared/Element";

// The character on the field picked up a Crystallize shard, and so gained the Crystallize shield of the shard's element
export interface KitCrystallizeShardPickedUpEvent {
  characterId: number;
  element: Element;
  kind: typeof KitEventKind.CrystallizeShardPickedUp;
}
