import { refineAtLeastOne, selectUserInAuthSchema } from "@esposter/db-schema";

const updatableUserSchema = selectUserInAuthSchema.pick({ biography: true, image: true, name: true });

export const updateUserInputSchema = refineAtLeastOne(
  updatableUserSchema.partial(),
  updatableUserSchema.keyof().options,
);
