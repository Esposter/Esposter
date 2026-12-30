// What stands in the way of a lamp's light, seen from the lamp as a square round its whole cone, `LAMP_SHADOW_SIZE`
// Texels a side and row by row from its bottom left: each texel how far off the nearest thing stands along the way the
// Lamp looks, as a share of its reach in 255 steps, all of them where nothing does. `strength` is the share of the
// Light it stops
export interface LampShadow {
  depths: Uint8Array;
  strength: number;
}
