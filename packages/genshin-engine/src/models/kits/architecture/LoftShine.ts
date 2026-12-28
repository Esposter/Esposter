// The light a crystal gives off by day and by night, in linear light: its own where it faces the eye, and toward its
// Edges its rim's, by one less how far it faces the eye raised to the rim's power
export interface LoftShine {
  color: [red: number, green: number, blue: number];
  rimColor: [red: number, green: number, blue: number];
  rimPower: number;
}
