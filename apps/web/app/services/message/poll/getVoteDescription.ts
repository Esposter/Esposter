import { pluralize } from "@esposter/shared";

export const getVoteDescription = (count: number) => `${count} ${pluralize("vote", count)}`;
