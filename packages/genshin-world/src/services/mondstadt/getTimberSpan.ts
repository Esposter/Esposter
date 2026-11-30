import { MONDSTADT_TIMBER_PROUD, MONDSTADT_TIMBER_THICKNESS } from "#src/services/mondstadt/constants";

// The span of a timber member on one side of a wall: its inner face sits in the plaster and its outer face stands proud
export const getTimberSpan = (sign: number, halfExtent: number): [number, number] =>
  sign < 0
    ? [-halfExtent - MONDSTADT_TIMBER_PROUD, -halfExtent + MONDSTADT_TIMBER_THICKNESS]
    : [halfExtent - MONDSTADT_TIMBER_THICKNESS, halfExtent + MONDSTADT_TIMBER_PROUD];
