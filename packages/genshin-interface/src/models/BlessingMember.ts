// A member the blessing screen lists, with the health and the level its card shows
export interface BlessingMember {
  healthShare: number;
  id: number;
  levelText?: string | undefined;
  // The member's name in the reader's language
  name: string;
}
