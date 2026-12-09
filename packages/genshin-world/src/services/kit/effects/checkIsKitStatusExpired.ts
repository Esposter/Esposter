import type { KitEffectExpiredEvent } from "#src/models/kit/KitEffectExpiredEvent";
import type { KitEvent } from "#src/models/kit/KitEvent";
import type { KitStatus } from "#src/models/kit/KitStatus";

import { KitEventKind } from "#src/models/kit/KitEventKind";
import { KitEffectKind } from "#src/services/kit/KitEffectKind";

// Whether an event is a status of an id on a character running out of the team's effects
export const checkIsKitStatusExpired = (
  event: KitEvent,
  characterId: number,
  id: string,
): event is { effect: KitStatus } & KitEffectExpiredEvent =>
  event.kind === KitEventKind.EffectExpired &&
  event.effect.kind === KitEffectKind.Status &&
  event.effect.characterId === characterId &&
  event.effect.id === id;
