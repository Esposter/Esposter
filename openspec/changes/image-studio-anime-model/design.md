# Image Studio anime model

## Routes, for the owner to pick

- **An anime model a public page may serve.** Neta Lumina is listed under Apache-2.0, trained on millions of anime pictures, and reads both tags and plain sentences. Not yet checked: its licence on its own card, its text encoder's own terms, and whether it runs in a browser at a bearable speed, since it is not distilled to a few steps as the current model is.
- **Anima, for the owner alone.** The model the studio wants, with a browser build already proven, run where no third party uses it. The licence excludes the public page, so this route gives up the page's visitors.
- **Anima, with its maker's permission** for a free public page. Nothing else changes, and nothing can be built until an answer comes. Being free is not enough by itself: the licence's definition of a non-commercial purpose leaves out any use in direct interaction with third-party end users. The request goes to the licensing address on [Anima's model card](https://huggingface.co/circlestone-labs/Anima), and NVIDIA's open model terms the card also names are read with it.

The first route is checked before it is chosen, since a licence or a speed can rule it out.

## Rejected

- **Searching for references when an image is asked for.** The pipeline takes no picture as input, so what a search finds cannot reach the model, and rewriting jargon into plain words does not teach it a character.
- **Serving Anima on the public page anyway.** Its licence names that use as not allowed.

## Sources

- [Anima's licence](https://huggingface.co/circlestone-labs/Anima/blob/main/LICENSE.md), read for the deferred page.
