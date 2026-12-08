// An attribute and its amount as the game's tables write one: the amount under the dump's `value`,
// Zero where the dump leaves it out, and the attribute left out where it is none, the first of its enum
export interface ExcelProperty {
  propType?: string;
  value?: number;
}
