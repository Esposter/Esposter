const HASH_SEED = 5381;
const HASH_FACTOR = 33;
const ODD_HASH_FACTOR = 1_566_083_941;
// The number the game knows a name by where it keeps no text, a scene tag's, a stream's and a shader property's alike:
// Its .NET string hash, which hashes the characters at even and at odd places apart and joins the two
export const getNameHash = (name: string): number => {
  const hashes: [number, number] = [HASH_SEED, HASH_SEED];
  for (const [index, character] of Buffer.from(name).entries()) {
    const half = index % 2 === 0 ? 0 : 1;
    hashes[half] = Math.imul(hashes[half], HASH_FACTOR) ^ character;
  }
  const [evenHash, oddHash] = hashes;
  return (evenHash + Math.imul(oddHash, ODD_HASH_FACTOR)) >>> 0;
};
