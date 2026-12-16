// One chunk of a sound bank: its tag, the offset its body starts at and the size the body counts
export interface SoundBankChunk {
  body: number;
  size: number;
  tag: string;
}
