// One artifact the picker offers as fodder: its name, its caption, its rarity in stars and whether it is chosen
export interface EnhanceFodderOption {
  caption: string;
  id: string;
  isSelected: boolean;
  name: string;
  rarity: number;
}
