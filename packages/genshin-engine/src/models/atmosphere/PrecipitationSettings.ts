// How one kind of particle falls: its speed down under no wind, how far the wind carries it per metre a second of it,
// The streak's length and width in metres, how far it sways side to side, and its opacity. `roundness` is none for a
// Streak, which trails back along its fall, and whole for a flake, which is a soft round dot facing the eye
export interface PrecipitationSettings {
  fallSpeed: number;
  length: number;
  opacity: number;
  roundness: number;
  sway: number;
  width: number;
  windDrift: number;
}
