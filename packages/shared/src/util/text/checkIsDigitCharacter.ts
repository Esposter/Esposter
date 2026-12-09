// A decimal digit, one of the ten ASCII characters from 0 to 9. It reads one character, so an empty one past a source's
// End is not a digit
export const checkIsDigitCharacter = (character: string): boolean => character >= "0" && character <= "9";
