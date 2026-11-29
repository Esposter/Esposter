import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe } from "vitest";

// Gives every test of the suite that calls it a fresh Pinia, which the store the suite reads is created on
export const setupPinia = () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });
};

describe.todo("setupPinia");
