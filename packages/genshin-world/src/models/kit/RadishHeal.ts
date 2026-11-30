// A radish's heal: its share of the thrower's Max HP and its flat amount, given to the active character, or to each
// Member of the deployed team when it heals the team
export interface RadishHeal {
  flat: number;
  healsTeam: boolean;
  maxHealthShare: number;
}
