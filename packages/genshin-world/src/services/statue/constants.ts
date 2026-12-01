import { Element } from "#src/models/shared/Element";
import { RegionId } from "#src/models/shared/RegionId";

// The most the statues raise the party's maximum stamina to, whatever the regions have reached
export const MAXIMUM_STAMINA_CAP = 240;
// The Restorative Power a statue unlocked adds to the pool, the Statues of the New Moon among them
export const RESTORATIVE_POWER_PER_STATUE = 5000;
// The share of the pool's maximum that regenerates each refill, and the seconds one refill takes
export const RESTORATIVE_POWER_REFILL_SHARE = 0.01;
export const RESTORATIVE_POWER_REFILL_SECONDS = 15;
// The share of a character's Max HP one click on the Blessing heals it by
export const BLESSING_HEAL_HEALTH_SHARE = 0.1;
// The seconds a character stands by a statue's base before auto-recover runs, the wiki's two
export const AUTO_RECOVER_DWELL_SECONDS = 2;
// Provisional: the threshold's percentage of a member's Max HP, the steps the screen's control moves it by, its largest
// And the one it starts at, until statue-blessing.mkv records the game's steps. The step is the share one click heals
export const AUTO_RECOVER_THRESHOLD_STEP_PERCENT = 10;
export const AUTO_RECOVER_THRESHOLD_MAXIMUM_PERCENT = 100;
export const AUTO_RECOVER_THRESHOLD_DEFAULT_PERCENT = 50;
// The Adventure Rank EXP each Oculus gives when it is collected, as the wiki's Adventure EXP page states it
export const OCULUS_ADVENTURE_EXP = 60;
// The distance an Oculus is touched from to be found, and the distance one shows on the minimap from, both provisional
// Until the minimap clip in the roadmap's References sought list re-measures them
export const OCULUS_TOUCH_RADIUS = 2;
export const OCULUS_MINIMAP_DISTANCE = 40;
// The Oculus stand-in's radius and colour, until its model lands
export const OCULUS_STAND_IN_COLOR = 0xffd27f;
export const OCULUS_STAND_IN_RADIUS = 0.6;
// Mondstadt's Oculi, the only region's published so far, the region the world reads its Oculus places for
export const OCULUS_REGION_ID = RegionId.Mondstadt;
// Provisional: the minimap mark's share of the minimap's radius.
// Until the minimap clip in the roadmap's References sought list measures the Oculus's Own mark
export const OCULUS_MARK_RADIUS_SHARE = 0.04;
// Anemo and Pyro the Traveler holds before the quest is done, so their bonuses come with it rather than with a
// Resonance
export const ELEMENTS_HELD_BEFORE_HOMECOMING: Element[] = [Element.Anemo, Element.Pyro];
