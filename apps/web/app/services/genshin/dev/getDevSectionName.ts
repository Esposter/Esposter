import { getDevTabName } from "#src/services/genshin/dev/getDevTabName";

// The section a variable's group is titled by in its tab: what follows the tab's name, so `Look/Sky` is titled `Sky`
export const getDevSectionName = (group: string): string => group.slice(getDevTabName(group).length + 1);
