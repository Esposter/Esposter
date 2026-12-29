import { GRADE_SIZE } from "genshin-engine";
import { z } from "zod";

const MAX_COLOR = 0xffffff;
// A grade's record as the publish writes it: the colour each texel of its cube shows, red along the cube fastest, then
// Green, then blue
export const gradeRecordSchema = z.array(z.int().min(0).max(MAX_COLOR)).length(GRADE_SIZE ** 3);
