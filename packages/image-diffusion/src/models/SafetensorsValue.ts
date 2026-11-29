// How one value of a dtype takes its bytes, and how it is read from a file's little-endian bytes
export interface SafetensorsValue {
  bytes: number;
  read: (view: DataView, offset: number) => number;
}
