// A reference's bloom baseline at one measurement: the reference and our frame without the bloom, at the display width,
// And the pixels the scene's light glows on, every structure of the bloom read against them
export interface BloomBaseline {
  reference: Buffer;
  region: Uint8Array;
  unbloomed: Buffer;
}
