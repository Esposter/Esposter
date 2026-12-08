import { takeOne } from "@esposter/shared";

// A seed drawn from the device's random source, which an image is made from and a reader can pick anew
export const drawImageStudioSeed = () => takeOne(crypto.getRandomValues(new Uint32Array(1)), 0);
