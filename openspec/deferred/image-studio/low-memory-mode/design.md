# Low-memory mode

A mode for cards that cannot hold the whole model at once: the page times one denoising step after the first load, and when that step is slow it defaults to this mode and a 768×768 image. In the mode the worker creates the text encoder's session, encodes the prompt and releases it before it creates the denoiser's, so the two are never on the GPU together.

The page creates all three sessions at load and keeps them. It starts at a small size with a field to change it, and a generation the GPU cannot hold fails with a message to try a smaller one.

## Why deferred

- The mode trades memory for time on every generation, since the weights it releases are read into the GPU again for the next one.
- Nothing here can check it. The owner's card holds all three sessions with room to spare, so neither the release order nor a step time that should switch the mode on can be verified, and a path no machine runs is a path that breaks unseen.

## Revisit when

A visitor, or a machine with a smaller card, reports that a generation fails at every size.

## Cheaper interim

The standard size, with Detailed off, which the failure message asks for.
