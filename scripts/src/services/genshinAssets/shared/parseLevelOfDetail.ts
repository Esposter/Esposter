const LEVEL_OF_DETAIL_REGEX = /^(?<part>.+)_Lod(?<level>\d+)$/u;
// The part an object or a mesh is named for and the level of detail it is, 0 the finest, where its name gives one
export const parseLevelOfDetail = (name: string): { level: number; part: string } | undefined => {
  const { level = "", part = "" } = LEVEL_OF_DETAIL_REGEX.exec(name)?.groups ?? {};
  return part ? { level: Number(level), part } : undefined;
};
