/* oxlint-disable typescript/method-signature-style -- exception: method signatures required for generic overloads on
   built-in interfaces */
import type { Entries } from "type-fest";

declare global {
  interface ObjectConstructor {
    // If we get "object" type <=> keyof object extends never, then we fallback to a usable type
    entries<T extends object>(o: T): keyof T extends never ? [string, unknown][] : Entries<T>;

    fromEntries<T extends [PropertyKey, unknown]>(entries: Iterable<T>): Record<T[0], T[1]>;

    groupBy<K extends PropertyKey, T>(items: Iterable<T>, keySelector: (item: T, index: number) => K): Record<K, T[]>;
  }
}
