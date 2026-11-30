import { CharacterTermsEncoding } from "#src/models/character/CharacterTermsEncoding";

export const getEncodings = (bytes: Uint8Array): CharacterTermsEncoding[] => {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return [CharacterTermsEncoding.Utf16LittleEndian];
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return [CharacterTermsEncoding.Utf16BigEndian];
  return [CharacterTermsEncoding.Utf8, CharacterTermsEncoding.ShiftJis, CharacterTermsEncoding.Gbk];
};
