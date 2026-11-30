// The sum of one scalar hook's value over the kit and then each module, a hook a passive lacks giving none
export const sumHookValues = (hookValues: readonly (number | undefined)[]): number =>
  hookValues.reduce<number>((sum, hookValue) => sum + (hookValue ?? 0), 0);
