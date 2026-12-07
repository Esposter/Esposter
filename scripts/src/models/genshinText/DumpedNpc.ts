// One row of the game's character table: an id a dialog's speaker names, its name by text hash, and the body its model
// Is drawn with, which the dump leaves out of about half its rows
export interface DumpedNpc {
  bodyType?: string;
  id: number;
  nameTextMapHash: number;
}
