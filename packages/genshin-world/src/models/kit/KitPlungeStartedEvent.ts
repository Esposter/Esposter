import type { KitEventKind } from "#src/models/kit/KitEventKind";

// A plunge of a member of the deployed team landed and started its strike, as the body reaches the ground: the member
// Whose plunge it was. Its hits land after this, so a count a plunge keeps starts again here
export interface KitPlungeStartedEvent {
  characterId: number;
  kind: typeof KitEventKind.PlungeStarted;
}
