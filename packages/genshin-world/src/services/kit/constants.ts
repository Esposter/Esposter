import type { AttackArea } from "#src/models/kit/AttackArea";

import { ReactionType } from "#src/models/combat/ReactionType";
import { WeaponType } from "#src/models/weapon/WeaponType";
import { KIT_FRAMES_PER_SECOND } from "#src/services/shared/constants";
import { LocomotionState } from "genshin-engine";

// The reach a kit's strikes, and a sword's attacks, target within: 5 metres and 6 high, the wiki's targeting reach
export const STRIKE_TARGETING_AREA: AttackArea = Object.freeze({ angle: 2 * Math.PI, height: 6, radius: 5 });
// The reach a kit's skill, burst and plunges target within: 15 metres and 10 high, the wiki's
export const SKILL_TARGETING_AREA: AttackArea = Object.freeze({ angle: 2 * Math.PI, height: 10, radius: 15 });
// The states a kit's normal attacks, charged attack and plunge landings start and continue on, on the ground
export const ON_FOOT_LOCOMOTION_STATES: readonly LocomotionState[] = [
  LocomotionState.Idle,
  LocomotionState.Run,
  LocomotionState.Sprint,
  LocomotionState.Walk,
];
// The states a skill or burst starts and continues in as well as on the ground: falling and jumping
export const AIRBORNE_LOCOMOTION_STATES: readonly LocomotionState[] = [LocomotionState.Fall, LocomotionState.Jump];
// The states a dash or a jump action continues in: dashing as well as falling and jumping
export const MOVEMENT_LOCOMOTION_STATES: readonly LocomotionState[] = [
  LocomotionState.Dash,
  ...AIRBORNE_LOCOMOTION_STATES,
];
// Holding the attack past this many seconds makes the string's next strike a charged attack, once the strike ends
// Provisional: the hold a recording of the attack clips' input reads, through `genshin:assets timings`
export const CHARGED_ATTACK_HOLD_SECONDS = 0.3;
// The string starts again once this many seconds have passed since a strike ended unpressed
// Provisional: the pause between strikes a recording of the attack clips reads, through `genshin:assets timings`
export const NORMAL_ATTACK_RESET_SECONDS = 0.5;
// A plunge strikes once every this many seconds while it falls
// Provisional: the collision interval a recording of the plunge clip reads, through `genshin:assets timings`
export const PLUNGE_COLLISION_SECONDS = 0.3;
// A plunge landing from a drop higher than this is a high plunge, and from or under it a low one, as the wiki gives
export const HIGH_PLUNGE_MIN_HEIGHT = 2.4;
// The wiki's targeting score weighs an enemy's nearness to the body at 0.7 and its being ahead of it at 0.3
export const TARGET_DISTANCE_WEIGHT = 0.7;
export const TARGET_ANGLE_WEIGHT = 0.3;
// Provisional: an enemy's strike is its ATK at this multiple, which no table gives
// Until the enemy strike clip in the roadmap's References sought list measures it
export const ENEMY_STRIKE_TALENT_MULTIPLIER = 1;
// Provisional: the gauge an enemy's elemental strike applies, one of the 1, 1.5, 2 and 4 units the Elemental Gauge
// Theory page says most enemy attacks apply, until each attack's own gauge is authored
export const ENEMY_STRIKE_GAUGE = 1;
// A summon lives this many seconds past its last hitmark, and a field this many past its last tick, so the step that
// Lands the last hit or runs the last tick still has it on the field however its clock and its seconds left round
export const SUMMON_LINGER_SECONDS = 0.1;
// A field's radius when it holds every body, as a field that rings the character on the field wherever it moves, or one
// That only runs its ticks on a schedule, does
export const UNBOUNDED_FIELD_RADIUS = Number.POSITIVE_INFINITY;
// The reactions that are Electro-related whatever element they swirl or crystallize, as the wiki counts Quicken and
// Aggravate and not Spread. https://genshin-impact.fandom.com/wiki/Undone_Be_Thy_Sinful_Hex
export const ELECTRO_REACTION_TYPES: ReadonlySet<ReactionType> = new Set([
  ReactionType.Aggravate,
  ReactionType.ElectroCharged,
  ReactionType.Hyperbloom,
  ReactionType.Overloaded,
  ReactionType.Quicken,
  ReactionType.Superconduct,
]);
// The weapons a melee infusion converts the attacks of, a sword's, a claymore's or a polearm's, while a bow or a
// Catalyst wielder keeps its own, as gcsim v2.47.2 (MIT) gives Fantastic Voyage's and Layered Frost's infusions
export const MELEE_WEAPON_TYPES: ReadonlySet<WeaponType> = new Set([
  WeaponType.Claymore,
  WeaponType.Polearm,
  WeaponType.Sword,
]);
// The status a Natlan character carries while it is in its Nightsoul's Blessing, for the seconds the blessing lasts
export const NIGHTSOUL_BLESSING_STATUS_ID = "nightsoul-blessing";
// The status a kit completes a held skill's charge with, which its release reads as the highest hold level
export const KIT_SKILL_CHARGE_ID = "kit-skill-charge";
// The status a kit gives a character's next charged attack a skip of its charge with, which that attack spends
export const KIT_CHARGE_SKIP_ID = "kit-charge-skip";
// The status a skill's swap lock holds on its character, which holds a swap off them while it lasts
export const KIT_SWAP_LOCK_ID = "kit-swap-lock";
// The resource a Natlan character holds its Nightsoul points as, which it holds only while its blessing lasts
export const NIGHTSOUL_POINTS_ID = "nightsoul-points";
// The status Haunted Night puts a Geo character in, for the seconds it lasts, which its Nightingale's Song stacks last
// With
export const HAUNTED_NIGHT_STATUS_ID = "haunted-night";
// The stacks of Nightingale's Song a character holds in Haunted Night, each one a hit of Geo DMG by its party consumes
export const NIGHTINGALE_SONG_STATUS_ID = "nightingale-song";
// The Nightingale's Song stacks a character has gained from Geo Constructs since its Haunted Night began, against the
// Cap
export const NIGHTINGALE_SONG_EXTRA_STATUS_ID = "nightingale-song-extra";
// The Polestar Field a Stellar-Conduct leaves round the body, 15 metres in radius, as the wiki and gcsim give it
export const POLESTAR_FIELD_RADIUS = 15;
// The seconds a Polestar Field stands for, and a Stellar-Conduct refreshes it to. The wiki gives 7 seconds where gcsim
// Gives 6 (sscFieldDur in v2.47.2): the wiki's is kept, provisional.
// Until the polestar field clip in the roadmap's References sought list reads it
export const POLESTAR_FIELD_SECONDS = 7;
// A Polestar Field's schedule, every 4 seconds, the wiki's and gcsim's think interval (sscThinkInterval)
export const POLESTAR_FIELD_TICK_SECONDS = 4;
// The id a Polestar Field is found by, so a standing one is refreshed rather than a second placed
export const POLESTAR_FIELD_ID = "polestar";
// The Physical RES a Polestar Field takes off the enemies inside it, 40%: the wiki's Stellar-Conduct page, and gcsim's
// Physical RES of -0.40 in the field's area (pkg/reactable/stellarconduct_gadget.go)
export const POLESTAR_PHYSICAL_RES_REDUCTION = 0.4;
// The id a Polestar Field's reduction is held under on each enemy it is over, so each step refreshes it rather than
// Adds
export const POLESTAR_SHRED_STATUS_ID = "polestar-shred";
// The source the Starlight Prism's Cryo and Electro DMG Bonus buffs are held under, so each step restarts them
export const POLESTAR_BUFF_SOURCE = "polestar";
// The status every deployed member carries while the body stands inside a Polestar Field, the Radiance: Stellar-Conduct
// State a kit reads its character's Radiance from, as gcsim's PolestarFieldKey status each think of the field gives
// Every character while the player stands in its area (pkg/reactable/stellarconduct_gadget.go:160)
export const RADIANCE_STELLAR_CONDUCT_STATUS_ID = "radiance-stellar-conduct";
// Stellar Swirls a vortex takes before it explodes at once: six, the third stack being its level-up
// Three more come after that level-up before it explodes (gcsim sswMaxStacks)
export const STELLAR_VORTEX_MAX_STACKS = 6;
// A Stellar Vortex's explosion radius at Lv. 1 and at Lv. 2 (gcsim sswStackRadius)
export const STELLAR_VORTEX_LEVEL_ONE_RADIUS = 6;
export const STELLAR_VORTEX_LEVEL_TWO_RADIUS = 8;
// Measured: gcsim v2.47.2 template/sourcewaterdroplet/sourcewaterdroplet.go, a droplet lasts 878 frames
export const SOURCEWATER_DROPLET_FIELD_ID = "sourcewater-droplet";
export const SOURCEWATER_DROPLET_SECONDS = 878 / KIT_FRAMES_PER_SECOND;
// The fewest Hexerei members a team holds Hexerei: Secret Rite with, as gcsim reads its GetHexereiCount against two
// (internal/weapons/spear/disasterandremorse/disasterandremorse.go:49)
export const HEXEREI_SECRET_RITE_MINIMUM = 2;
// Ifa's Rescue Essentials, her A1, are the Nightsoul points of her party, up to 150, held while her blessing lasts.
// The wiki's passive text and gcsim's team sum give them. Each one adds 0.2% to the party's Lunar-Charged DMG, as the
// Description of the proud skill 1132101 (TextMap 2399084529) gives it.
export const RESCUE_ESSENTIALS_CAP = 150;
export const RESCUE_ESSENTIALS_LUNAR_CHARGED_DAMAGE_BONUS = 0.002;
// The characters that are Hexerei, as the wiki's Hexerei Characters category lists them: Albedo, Durin, Fischl, Klee,
// Lohen, Mona, Nicole, Prune, Razor, Sucrose, Varka and Venti, read from genshin-impact.fandom.com.
// The dump tags none of them, so the wiki is the citation for the set.
// https://genshin-impact.fandom.com/wiki/Category:Hexerei_Characters
export const HEXEREI_CHARACTER_IDS: ReadonlySet<number> = new Set([
  10_000_020, 10_000_022, 10_000_029, 10_000_031, 10_000_038, 10_000_041, 10_000_043, 10_000_123, 10_000_128,
  10_000_129, 10_000_131, 10_000_132,
]);
// The ascensions a passive talent unlocks at and the constellations a character's own effects are live from, each
// Named by the count it stands for, so a kit reads its gate rather than a bare number
export const ASCENSION_1 = 1;
export const ASCENSION_4 = 4;
export const CONSTELLATION_1 = 1;
export const CONSTELLATION_2 = 2;
export const CONSTELLATION_4 = 4;
export const CONSTELLATION_6 = 6;
