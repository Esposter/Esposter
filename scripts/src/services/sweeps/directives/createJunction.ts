import { symlinkSync } from "node:fs";

// A junction takes an absolute target and needs no privilege on Windows, where a symbolic link does
export const createJunction = (target: string, path: string): void => {
  symlinkSync(target, path, "junction");
};
