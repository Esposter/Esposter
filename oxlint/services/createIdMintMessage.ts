// An id is minted by `v7` from `uuid`: `randomUUID` and `v4` both make a version 4, which the id validators refuse
export const createIdMintMessage = (bannedName: string): string =>
  `Mint an id with \`v7\` from \`uuid\`, never \`${bannedName}\`: a version 4 is refused by the id validators. See openspec/specs/architecture/id-validation/design.md.`;
