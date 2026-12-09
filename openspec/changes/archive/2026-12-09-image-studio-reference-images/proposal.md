# Image Studio reference images

## Why

Words alone are a poor way to say where things stand, how a figure is posed or what an earlier picture got right. Current image tools let a picture say it.

## What Changes

- A visitor can start from a picture of their own, or one the studio made, and choose how far to move from it.
- It runs in the browser on the studio's own model.

## Capabilities

- **image-studio/generation** (modified)

## Impact

- The model's download grows by the autoencoder's encoder: 131 MiB in 14 objects, so the model takes 6.22 GiB in 500 objects where it took 6.09 GiB in 486.
