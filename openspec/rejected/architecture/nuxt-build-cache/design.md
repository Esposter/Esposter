# Nuxt build cache

`experimental.buildCache` keeps the Vue and the server builds under `node_modules/.cache/nuxt/builds` and restores each one when nothing it read has changed.

## Why not

**It saves time only where nobody waits.** An unchanged app builds in about half the time on a local machine, and a build after one changed page takes as long as a cold one. CI and the deploys start from an empty checkout, so a hit there needs the cache carried from run to run: tens of megabytes for each build and environment, restored and saved each time, against an app build that takes well under a minute on a runner. CI's app build is never the job a push waits for, and a deploy spends most of its time elsewhere.

**Its correctness is not the reason.** A build with the cache on picked up a changed setting, a changed server file and a changed package's output, and left no old value behind. The same content with new file times, as a fresh checkout has, was still restored.

## The revisit trigger

A changed page building faster than a cold build, or the app build becoming the longest step of a deploy.
