import type { DistanceFade } from "#src/models/atmosphere/DistanceFade";

// How the discs of one kind are drawn, as the game's glow material states it
export interface HaloMaterial {
  // The metres to what stands behind a disc over which it fades
  depthFade: number;
  // Where a disc fades out as the camera leaves it
  farFade?: DistanceFade | undefined;
  // Whether it hides what is behind it as a mist does, where any other adds its light to it
  isCovering?: boolean | undefined;
  // Whether it turns to face the camera. One that does not stands as it is placed, is drawn from its front alone, and
  // Fades as it is seen edge on
  isFacing?: boolean | undefined;
  // Where a disc fades in as the camera leaves it
  nearFade: DistanceFade;
  // How strongly its discs shine. Absent where each disc's own strength is in tables the install does not hold
  opacity?: number | undefined;
}
