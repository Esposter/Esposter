import type { CharacterPackReader } from "#src/models/character/CharacterPackReader";
import type { LightUniforms } from "genshin-engine";
import type { DataTexture } from "three";

// What a character's model is read with: the character whose model it is, which sets the metres its PMX unit stands for,
// where its pack is read from, the light its material is shaded by and the world's ramp the toon is drawn on
export interface CharacterMeshOptions {
  characterId: number;
  characterPackReader: CharacterPackReader;
  lightUniforms: LightUniforms;
  rampTexture: DataTexture;
}
