// Where each frame step runs, in the order the frame runs them. A step runs after every step at a lower slot, so a step
// That reads what another one advanced takes a later slot. Each owner registers its step at the slot its state is
// Advanced at, and nothing else orders the frame
export const WorldFrameSlot = {
  ReadInput: 0,
  HudSeconds: 1,
  Screen: 2,
  MenuNavigation: 3,
  ShortcutWheel: 4,
  HudHidden: 5,
  ElementalSight: 6,
  Puzzles: 7,
  DayOutcrops: 8,
  Domain: 9,
  Trial: 10,
  Abyss: 11,
  MiningOutcrops: 12,
  BossMoves: 13,
  OutcropTouch: 14,
  Fishing: 15,
  Cursor: 16,
  QuickUse: 17,
  GadgetCooldown: 18,
  PartySwitch: 19,
  QuestTracker: 20,
  Interaction: 21,
  Holds: 22,
} as const;
export type WorldFrameSlot = (typeof WorldFrameSlot)[keyof typeof WorldFrameSlot];
