// A column a read depends on, by its table's database name and its key in the table's definition
export interface ReadSetColumn {
  column: string;
  table: string;
}
