# CI runs only what a commit still needs

## Why

A busy day spends over four thousand runner-minutes, and much of it checks something already checked, or starts machines that find nothing to do:

| Where the minutes go     | Magnitude in a busy day      | What is wasted                                                                                                       |
| :----------------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------------------- |
| The coverage shards      | well over half of everything | eight shards each work out the same selection, and a push of prose alone starts all eight to run nothing             |
| CI on `main`             | about a quarter              | `main` only receives commits `ai/queue` ran, and about a third of those minutes were on a commit already green there |
| CI on Renovate branches  | about a quarter              | each of several branches runs the whole suite, again after every rebase                                              |
| Benchmarks on every push | hundreds                     | they only prove each benchmark still runs                                                                            |
| CodeQL on `main`         | a couple of hundred          | the same commits are scanned on the default branch                                                                   |

Runners cost this public repository nothing in money. The cost is waiting: jobs share one concurrency limit, so a job that has nothing to do delays one that has.

## What changes

- A push run works out the affected tests **once**, and starts as many shards as they need, or none. The shards run the files they are given and work out nothing.
- The base of that selection is the last commit whose **tests** passed, so a red lint or typecheck no longer widens every following push to the whole suite.
- A commit that already passed every check is not checked again.
- Benchmarks run once a day, CodeQL scans the default branch only, and the dependency updates that merge themselves arrive in one branch.

## What does not change

Every test still runs once a night and on demand, a lockfile or configuration change still runs every test, and nothing selects tests but Vitest itself. The review's own runs are the review, and are left alone.
