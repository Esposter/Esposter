import type { LoginClouds } from "#src/models/login/LoginClouds";
import type { LoginCloudsData } from "#src/models/login/LoginCloudsData";
import type { LoginWalkway } from "#src/models/login/LoginWalkway";
import type { CloudSprite, SkyUniforms } from "genshin-engine";
import type { UniformNode } from "three/webgpu";

import { LoginCloudBand } from "#src/models/login/LoginCloudBand";
import { LoginCloudBandMap } from "#src/services/login/cloud/LoginCloudBandMap";
import { LOGIN_CLOUD_SEA_ROW } from "#src/services/login/scene/constants";
import { takeOne } from "@esposter/shared";
import { createCloudAtlasTexture, createCloudBandSprite, placeCloudBand } from "genshin-engine";
import { Group, MathUtils } from "three";

// The texels each painted cloud's cell is drawn at in its band's atlas
const CLOUD_CELL_SIZE = 256;
// The band heaped under the walkway, the sea of cloud that scrolls past with it
const SEA_BAND = LoginCloudBand.Bottom;
// A fitted loop as the data file holds it, its points as pairs
const toLoops = (loops: number[][][]): [number, number][][] =>
  loops.map((loop) => loop.map(([x = 0, y = 0]): [number, number] => [x, y]));
// The login sky's clouds: each band's painted clouds, fitted from its emitter's atlas, drawn once into an atlas of our
// Own and scattered as billboards, one sprite a band, lit and shaded in the sky's cloud colours at the hour. The sea's
// Clouds scroll with the world, each wrapped round the camera within the sea's row, so as many stand ahead as behind;
// None stands where the walkway glides, which would carry it through the camera: each either clears the walkway to its
// Side or stays under it. Each band's sprite is named for its band and hands on its cover, the share of its clouds the
// Hour draws, and its clouds' places with the heights they were drawn between and the highest each may stand, which a
// Tool reads off the sprite
export const createLoginClouds = (
  clouds: LoginCloudsData,
  walkway: LoginWalkway,
  skyUniforms: SkyUniforms,
): LoginClouds => {
  // How far the walkway reaches to either side of its middle, its wings and all, which the camera glides along
  const walkwayHalfWidth = Math.max(...walkway.pieces.flatMap(({ outline }) => outline.map(([x = 0]) => Math.abs(x))));
  const group = new Group();
  const covers: Record<string, UniformNode<"float", number>> = {};
  const disposables: { dispose: () => void }[] = [];
  let sea: { depths: number[]; places: [number, number, number][] } | undefined;
  const seaLength = LOGIN_CLOUD_SEA_ROW.count * LOGIN_CLOUD_SEA_ROW.length;
  for (const [band, { aspect, sprites: fittedSprites }] of Object.entries(clouds)) {
    const sprites = fittedSprites.map(({ lit, outline }): CloudSprite => ({
      lit: toLoops(lit),
      outline: toLoops(outline),
    }));
    const atlas = createCloudAtlasTexture(sprites, CLOUD_CELL_SIZE);
    // The highest each cloud may stand: under the walkway for a sea's cloud that does not clear it to its side
    const placements = placeCloudBand(LoginCloudBandMap[band], sprites.length).map((placement) => ({
      ceiling:
        band !== SEA_BAND || Math.abs(placement.position[0]) - placement.width / 2 > walkwayHalfWidth
          ? Infinity
          : walkway.bottom - placement.width / aspect,
      placement,
    }));
    const keptPlacements = placements.filter(({ ceiling, placement }) => placement.position[1] < ceiling);
    const { cover, dispose, places, sprite } = createCloudBandSprite(
      atlas,
      keptPlacements.map(({ placement }) => placement),
      { aspect, spriteCount: sprites.length },
      skyUniforms,
    );
    disposables.push(atlas, { dispose });
    sprite.name = band;
    sprite.userData.ceilings = keptPlacements.map(({ ceiling }) => ceiling);
    sprite.userData.cover = cover;
    sprite.userData.heightRange = LoginCloudBandMap[band].heightRange;
    sprite.userData.places = places;
    covers[band] = cover;
    group.add(sprite);
    if (band === SEA_BAND) sea = { depths: places.map((place) => place[2]), places };
  }
  return {
    covers,
    dispose: () => {
      for (const disposable of disposables) disposable.dispose();
    },
    group,
    scroll: (scrolled) => {
      if (!sea) return;
      // Called every frame, so by index: an iterator's entries would allocate a pair a cloud
      for (let index = 0; index < sea.places.length; index++) {
        const place = sea.places[index];
        if (!place) continue;
        place[2] =
          MathUtils.euclideanModulo(takeOne(sea.depths, index) - scrolled + seaLength / 2, seaLength) - seaLength / 2;
      }
    },
  };
};
