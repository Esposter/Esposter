import type { TitledScreenKind } from "#src/models/screen/TitledScreenKind";

// A Paimon menu entry that opens a screen, its icon drawn from the table it sits in
export interface PaimonMenuScreenEntry<Icon> {
  icon: Icon;
  screenKind: TitledScreenKind;
}
