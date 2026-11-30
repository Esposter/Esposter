// Measured: gcsim v2.47.2 (MIT) neuvillette/asc.go, Ascension 4 gives a Hydro DMG Bonus of 0.6 for each unit of HP
// Share above 30%, at most 30%
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/neuvillette/asc.go
export const ASCENSION_4_HEALTH_SHARE_FLOOR = 0.3;
export const ASCENSION_4_HYDRO_DAMAGE_BONUS_PER_HEALTH_SHARE = 0.6;
export const ASCENSION_4_HYDRO_DAMAGE_BONUS_MAX = 0.3;
// Measured: gcsim v2.47.2 (MIT) neuvillette/charge.go, ChargeAttack and chargeJudgementTick. The charge's legal
// Evaluation starts three frames in and runs 209 frames less 57, 111 or 209 for the one, two or three Sourcewater
// Droplets it picks up. The judgement then lasts 173 frames, its eight waves landing 6, 28, 53, 78, 103, 128, 153 and
// 173 frames after it starts, its HP drains take 8% of Max HP at 40 frames and every 30 after while HP is above half,
// And each droplet picked up heals 16% of Max HP five frames later
// https://github.com/genshinsim/gcsim/blob/v2.47.2/internal/characters/neuvillette/charge.go
export const DECIDED_FRAMES = 3;
export const INITIAL_LEGAL_EVALUATION_FRAMES = 209;
export const LEGAL_EVALUATION_REDUCTION_FRAMES = [0, 57, 111, 209];
export const JUDGEMENT_FRAMES = 173;
// The end lag of the action the charge is cancelled into is not known here.
// So the default end lag gcsim gives an action is used.
export const END_LAG_FRAMES = 51;
export const MAX_PICKED_UP_DROPLETS = 3;
export const DROPLET_HEAL_FRAMES = 5;
export const DROPLET_HEAL_HEALTH_SHARE = 0.16;
export const DRAIN_FRAMES = [40, 70, 100, 130, 160];
export const DRAIN_HEALTH_SHARE = 0.08;
export const DRAIN_HEALTH_SHARE_FLOOR = 0.5;
