// A scene tag that holds by others, in the dump's client scene tag table: its expression joins their names by `&&` or
// By `||`, each negated by `!` or not, as `(!Hdj&&!Zyj)` does
export interface ExcelClientSceneTagRow {
  sceneId: number;
  sceneTagExpression: string;
  sceneTagName: string;
}
