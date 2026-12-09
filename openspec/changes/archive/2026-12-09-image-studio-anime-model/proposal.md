# Image Studio anime model

## Why

Image Studio is wanted for anime pictures, asked for in anime's own words: tags, jargon and characters. Z-Image Turbo is a general model and does not know them. A model learns what a word looks like from the pictures it was trained on, so neither a longer prompt nor a search at generation time teaches it: the pipeline takes text only, and a description can approximate a hairstyle but not a character. Anima knows them, and was set aside only for [its licence](../../../deferred/image-studio/licensed-models/design.md).

## What Changes

- The studio makes its images with a model trained on anime pictures and their tags, by the route the owner picks.

## Capabilities

- **image-studio/models** (modified)

## Impact

- The model's conversion, its hosted files, the download a visitor makes and the time one image takes.
