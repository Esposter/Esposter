import { collapseBlankLinesAt } from "#src/services/skills/extract/collapseBlankLinesAt";
import { computeHeadingLevels } from "#src/services/skills/extract/computeHeadingLevels";
import { toText } from "#src/services/skills/extract/toText";
import { takeOne } from "@esposter/shared";

const DEFAULT_INDEX_HEADING = "## Deep Dives";
// Appends each new page's index line to the end of the SKILL.md list under the index heading, creating the heading at
// The end of the file when the skill has none yet
export const indexPages = (
  skillText: string,
  indexLines: string[],
  indexHeading: string = DEFAULT_INDEX_HEADING,
): string => {
  const lines = skillText.split("\n");
  const headingLevels = computeHeadingLevels(lines);
  const indexStart = lines.findIndex(
    (line, index) => takeOne(headingLevels, index) > 0 && line.trimEnd() === indexHeading,
  );
  if (indexLines.length === 0) return toText(lines);
  else if (indexStart === -1) return toText([lines.join("\n").trimEnd(), "", indexHeading, "", ...indexLines]);

  const indexLevel = takeOne(headingLevels, indexStart);
  const nextHeadingIndex = headingLevels.findIndex(
    (headingLevel, index) => index > indexStart && headingLevel > 0 && headingLevel <= indexLevel,
  );
  const indexEnd =
    lines
      .slice(0, nextHeadingIndex === -1 ? lines.length : nextHeadingIndex)
      .findLastIndex((line) => Boolean(line.trim())) + 1;
  return toText(
    collapseBlankLinesAt(
      [...lines.slice(0, indexEnd), ...indexLines, "", ...lines.slice(indexEnd)],
      indexEnd + indexLines.length,
    ),
  );
};
