// A switch the material holds as a float, one or zero, or none where it holds no such switch
export const readSwitch = (nameFloatMap: ReadonlyMap<string, number>, name: string): boolean | undefined => {
  const value = nameFloatMap.get(name);
  return value === undefined ? undefined : value === 1;
};
