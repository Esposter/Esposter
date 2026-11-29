// The skills installer's lock file, read for the names of what it installed and the hash each copy was installed with
export interface SkillsLock {
  skills: Record<string, SkillsLockEntry>;
}

export interface SkillsLockEntry {
  computedHash: string;
}
