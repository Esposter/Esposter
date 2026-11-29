import { readCommit } from "#src/services/readBenchmarkEnvironment/readCommit";
import { GIBIBYTE, normalizeString } from "@esposter/shared";
import { arch, cpus, platform, release, totalmem } from "node:os";

// The host + commit snapshot rendered into every colocated results.md — bench numbers are only comparable
// Across runs on the same machine, so the markdown carries its own environment block.
export const readBenchmarkEnvironment = (): string => {
  const cpu = cpus();
  return [
    `- Commit: ${readCommit()}`,
    `- Node: ${process.version}`,
    `- OS: ${platform()} ${release()} (${arch()})`,
    // `os.cpus()` hands back the model exactly as the platform reports it, and some pad it to a fixed width —
    // A Ryzen 7730U arrives with ten trailing spaces. Unnormalized, the same host writes a different line than
    // It did before, so every artifact shows a one-line environment diff that means nothing.
    `- CPU: ${normalizeString(cpu[0]?.model) || "unknown"} × ${cpu.length}`,
    `- RAM: ${(totalmem() / GIBIBYTE).toFixed(1)} GiB`,
  ].join("\n");
};
