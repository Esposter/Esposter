export interface SlotTable {
  get: (key: number) => number | undefined;
  set: (key: number, slot: number) => void;
}
