// Where each frame step runs, in the order the frame runs them. A step runs after every step at a lower slot, so a step
// That reads what another one advanced takes a later slot. Each owner registers its step at the slot its state is
// Advanced at, and nothing else orders the frame
export const WorldFrameSlot = {
  ReadInput: 0,
  Reach: 1,
  HudSeconds: 2,
  Screen: 3,
  MenuNavigation: 4,
  ShortcutWheel: 5,
  HudHidden: 6,
  ElementalSight: 7,
  Puzzles: 8,
  DayOutcrops: 9,
  Domain: 10,
  Trial: 11,
  Abyss: 12,
  MiningOutcrops: 13,
  BossMoves: 14,
  OutcropTouch: 15,
  Fishing: 16,
  Cursor: 17,
  QuickUse: 18,
  GadgetCooldown: 19,
  PartySwitch: 20,
  QuestTracker: 21,
  Interaction: 22,
  Holds: 23,
} as const;
export type WorldFrameSlot = (typeof WorldFrameSlot)[keyof typeof WorldFrameSlot];
