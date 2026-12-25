import type { BirthdayCandidate } from "#src/models/BirthdayCandidate";
import type { Character } from "#src/models/Character";

import { getDaysUntil } from "#src/services/selection/getDaysUntil";
import { parseBirthday } from "#src/services/selection/parseBirthday";
import { hashString } from "#src/util/hashString";

// Whoever's birthday is nearest to today. A tie goes to the birthday still ahead over the one just passed, and
// What is left after that is one candidate per date, so every session started on one day meets the same character
export const pickCharacter = (roster: Character[], today: Temporal.PlainDate): Character | undefined => {
  const candidates = roster.flatMap<BirthdayCandidate>((character) => {
    const birthday = parseBirthday(character.birthday);
    if (!birthday) return [];

    const daysAhead = getDaysUntil(today, birthday);
    const daysBehind = getDaysUntil(birthday, today);
    return [{ character, distance: Math.min(daysAhead, daysBehind), isUpcoming: daysAhead <= daysBehind }];
  });
  if (candidates.length === 0) return undefined;

  const nearestDistance = Math.min(...candidates.map(({ distance }) => distance));
  const nearestCandidates = candidates.filter(({ distance }) => distance === nearestDistance);
  const upcomingCandidates = nearestCandidates.filter(({ isUpcoming }) => isUpcoming);
  const finalCandidates = (upcomingCandidates.length > 0 ? upcomingCandidates : nearestCandidates).toSorted(
    (firstCandidate, secondCandidate) => firstCandidate.character.name.localeCompare(secondCandidate.character.name),
  );
  const seededIndex = hashString(today.toString()) % finalCandidates.length;
  return finalCandidates[seededIndex]?.character;
};
