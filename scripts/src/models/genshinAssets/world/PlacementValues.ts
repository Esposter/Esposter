// What one placement sets over the materials its prefab is drawn in, each value by the hash of the property it sets
// (`getNameHash`): the colours, in linear light, with the vectors beside them, and the floats
export interface PlacementValues {
  colors: Record<string, [number, number, number, number]>;
  floats: Record<string, number>;
  // Which of its renderer's materials it sets them on, or -1 for them all
  materialIndex: number;
}
