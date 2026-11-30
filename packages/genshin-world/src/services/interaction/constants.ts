// Provisional best estimate: how far from the body a thing can be acted on, in
// Metres.
// The interaction reach clip in the roadmap's References sought list is owed for a slow walk up to a lone thing.
// Its distance can be solved on that walk.
export const INTERACTION_REACH = 2.5;
// Provisional best estimate: how many rows the prompt list shows at once.
// The pickup list clip in the roadmap's References sought list is owed for a pile of more things than the list holds
export const INTERACTION_WINDOW_SIZE = 5;
// How often a held F picks up again, in seconds: three pick ups by F, each 27 frames at 60 a second after the last, in
// A published PC clip of the English client, `captures/world-pickup.mkv` from 38.5 to 39.6 seconds. Whether F is held
// There rather than tapped is provisional
export const INTERACTION_HELD_REPEAT_SECONDS = 0.45;
// The radius of a drop's stand-in sphere, in metres
export const DROP_STAND_IN_RADIUS = 0.15;
// How many drops and how many residents the world draws stand-ins for at once, one instanced mesh of each kind
export const INTERACTABLE_CAPACITY = 64;
// The stand-ins' tints, until the drops and the residents are drawn as the game draws them
export const DROP_STAND_IN_COLOR = 0xf2_d0_6b;
export const RESIDENT_STAND_IN_COLOR = 0x8f_b8_e0;
// A chest's stand-in is a box.
// Until the chest stand-in clip in the roadmap's References sought list is matched, its side in metres
export const CHEST_STAND_IN_SIZE = 0.5;
// The box's tint, until the chests are drawn as the game draws them
export const CHEST_STAND_IN_COLOR = 0xb0_7a_3c;
// How many chests the world draws stand-ins for at once: above Mondstadt's 528 places, so each one has a box
export const CHEST_STAND_IN_CAPACITY = 640;
