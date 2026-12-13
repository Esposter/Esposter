import { COLORS } from "#src/services/visual/constants";
import { createRandomInteger } from "#src/util/math/random/createRandomInteger";
import { takeOne } from "@esposter/shared";

export const getRandomColor = () => takeOne(COLORS, createRandomInteger(COLORS.length - 1));
