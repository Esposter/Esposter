import { EN_US_GRAPHEME_SEGMENTER } from "@esposter/shared";

export const countEmojis = (value: string) => {
  let count = 0;
  for (const { segment } of EN_US_GRAPHEME_SEGMENTER.segment(value))
    if (/\p{Emoji_Presentation}|\p{Extended_Pictographic}/u.test(segment)) count += 1;
  return count;
};
