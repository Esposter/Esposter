// The sheets of ice the game lays flat over a stretch of water, each a mesh of its own for its one place
const SHEET_REGEX = /^BigWorld_\d+_\d+_Floe_/u;

export const checkIsSheetMesh = (mesh: string): boolean => SHEET_REGEX.test(mesh);
