# Image Studio wasm part count

## Why

The runtime's wasm is published as parts named `<name>.part<n>.wasm`, and the page joins whichever parts its committed lock names. `readImageStudioSessionFiles` used to require every part the runtime is cut into, a count it read from a constant. Commit 07b067168d removed that constant so the part names are written once, in the lock, and the reader took the parts from the lock's keys. Its completeness check became "at least one part", so a lock naming only some of the parts now yields a truncated wasm file set. The runtime then loads from half a binary and fails later, with no message that names the missing part.

## What needs deciding

Restoring the check needs the expected part count somewhere the page can read it, and the two ways to hold it are a design decision:

- **Record the count in the lock.** The converter writes the number of parts beside the keys, the page refuses a lock whose parts do not match it, and the one list stays where it was.
- **A second list shared by both sides.** The count moves to a package both the scripts and the web app import. This brings back the duplicate the commit removed in a different shape.

The recommendation is the first: the lock already carries the parts, so the count written with them cannot drift from them.

## Decision

The owner chose to carry the count with the parts, so the page refuses a lock naming only some of them. The lock format is hosted-assets' generic one, which records each object's bytes, extension, scope and hash and holds no count, so the count goes in each part's name: `<name>.part<n>of<total>.wasm`. Both options above are therefore set aside: a count in the lock would change the generic package, and a shared constant would bring back the duplicate the commit removed.

## What changes

The runtime's parts are named with their index and the total, the converter stages them under those names, and the reader refuses a lock that does not name every part of the total the names give.

## Not in this change

- Any change to how the parts are cut or published.
- The page's behaviour when the lock is missing entirely.
