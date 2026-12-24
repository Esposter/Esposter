// The fields read off one row of the game's localization table: its id and the Chinese Simplified path, each filed
// Under the table's own key for it, its kind, which the dump leaves unnamed under its field number, and the path of
// Each other language's file the row names
export interface ExcelLocalizationRow {
  dePath: string;
  enPath: string;
  esPath: string;
  frPath: string;
  idPath: string;
  itPath: string;
  jpPath: string;
  krPath: string;
  LAJGDDBHHPP: number;
  PHOLGGFMEGI: string;
  ptPath: string;
  ruPath: string;
  tcPath: string;
  thPath: string;
  trPath: string;
  unnamed54: number;
  viPath: string;
}
