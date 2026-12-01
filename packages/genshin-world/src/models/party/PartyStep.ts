import type { LunarChargedCloud } from "#src/models/party/LunarChargedCloud";
import type { ParticleSource } from "#src/models/party/ParticleSource";
import type { PartyHealthChange } from "#src/models/party/PartyHealthChange";

// The timers and scratch the step keeps between frames: each timer it runs down, the Verdant
// Dew it gathers toward the next Dew, and the changes to members' HP it sends to the kits and empties. No save or
// Screen holds any of it, so a reload starts each timer at zero and the changes empty
export interface PartyStep {
  // The seconds left of the fall the member on the field plays, while no member may be switched to, none once it ends
  // Or when nobody on the field has fallen. Not saved, so a reload onto a fallen member asks for the next one at once
  fallSecondsRemaining: number;
  // The changes to its members' HP not yet sent to the deployed team's kits, which the step on the field sends and
  // Empties
  healthChanges: PartyHealthChange[];
  lunarChargedCloud: LunarChargedCloud;
  // The seconds left before a Lunar-Crystallize Harmony may resonate again, none once it runs out
  lunarHarmonyCooldownSeconds: number;
  // The seconds left before the team's Nightsoul burst may go off again, none once it runs out, as the team holds one
  // Burst's interval for the whole team rather than for a character
  nightsoulBurstCooldownSeconds: number;
  // The seconds left before each source may drop its particle again, none once it is spent
  particleCooldownSecondsMap: Map<ParticleSource, number>;
  // The seconds of Verdant Dew gathered toward the next Dew, kept between Lunar-Blooms
  verdantGatheredSeconds: number;
  // The seconds left in which the last Lunar-Bloom lets the Verdant Dew gather
  verdantGatheringSeconds: number;
}
