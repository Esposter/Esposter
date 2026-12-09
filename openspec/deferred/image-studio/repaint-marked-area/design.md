# Repaint a marked area

A visitor marks part of a picture, and only that part is drawn again. It runs on the same autoencoder encoder as starting from a picture, and at each denoising step the unmarked part of the original is blended back in, so the picture outside the mark stays as it was.

## Why deferred

The reference-images change takes a technique only if it is established, small and one control in the panel, and it refuses a reference input that needs a screen of its own. Repainting needs two pieces the studio does not have. The first is a mask editor, a drawing surface the visitor paints the area on, and a surface of that kind is a screen of its own, which that rule refuses. The second is the latent blend at each step, a mechanism the studio would write itself rather than take from a maintained library.

## What it would be

- The mask is painted with an existing open-source drawing library, chosen when the idea is built.
- Each denoising step keeps the unmarked part of the original latent and denoises only the marked part.

## Revisit when

The owner asks for repainting, and an established, maintained mask component fits the settings panel as one control, so the studio writes no mask editor and no blend of its own.

## Cheaper interim

Starting from a picture, which the reference-images change builds: a visitor redraws the whole picture at a low strength.
