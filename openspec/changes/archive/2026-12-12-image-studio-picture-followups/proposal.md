# Image Studio picture follow-ups

## Why

A picture now starts an image (`image-studio/generation`), and the change that shipped it left four things unmeasured or unrun. The studio's encoder is downloaded and held by every visitor, including those who never choose a picture, and the 1024 px memory peak was measured without it. The picture is drawn with the browser's default for EXIF orientation, which no browser run has checked. The Python export that produced the encoder has a self-test nobody has run since. And the scenario the start was specified under has no test carrying its title.

Each of these is a question with an answer that either closes the item or changes the studio's load, so the answers come first and a build waits on them.

## What Changes

- The 1024 px memory peak and the text-only visitor's resident cost are measured with the encoder loaded, on a GPU card, and the figures go into the generation design.
- Only if the measured peak with the encoder exceeds the card budget does the encoder load when a picture is chosen rather than with the model. That would change the load contract, so it is specified before it is built.
- The picture's orientation, the export self-test and the start's test title are each checked and closed.

## Capabilities

- **image-studio/generation** (conditional): changes only if the measured peak exceeds the card budget.

## Impact

- No change to the download or the model's files unless the conditional build runs. A lazy encoder would keep a text-only visitor's load from holding the encoder's 0.13 GiB, and would add a load for the first picture.
