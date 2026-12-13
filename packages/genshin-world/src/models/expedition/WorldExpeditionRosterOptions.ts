// What the expedition's roster is read from: the name each character is listed by
export interface WorldExpeditionRosterOptions {
  getCharacterName: (characterId: number) => string;
}
