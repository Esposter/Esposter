import type { DistanceFade } from "#src/models/atmosphere/DistanceFade";
import type { HaloBeam } from "#src/models/atmosphere/HaloBeam";

// How the halos of one kind are drawn, as the game's material states it
export interface HaloMaterial {
  // The light of a ray, which stands as two crossed sheets, where any other halo is a disc
  beam?: HaloBeam | undefined;
  // Where a disc fades out as the camera leaves it
  farFade?: DistanceFade | undefined;
  // Whether it hides what is behind it as a mist does, where any other adds its light to it
  isCovering?: boolean | undefined;
  // Whether a disc turns to face the camera. One that does not stands as it is placed and is drawn from its front alone
  isFacing?: boolean | undefined;
}
