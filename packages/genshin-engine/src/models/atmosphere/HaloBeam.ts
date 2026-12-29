// The light of a kind of halo that is a ray, by its place along the ray and across it, as the game's material mixes its
// Two textures: one even over the ray, one of streaks that drift across it, and a ramp that is brightest partway along
export interface HaloBeam {
  // How strongly the even light shows
  baseLight: number;
  // Where the ramp starts along the ray from its foot, in the ramp's own length, and how many of the ramp the ray runs
  rampOffset: number;
  rampScale: number;
  // How strongly the streaks show, and how many times they repeat across the ray
  streakLight: number;
  streakScale: number;
}
