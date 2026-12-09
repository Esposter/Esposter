# Vize rule: media has captions

Enabling vize's `a11y/media-has-caption`, which asks every `<audio>` and `<video>` to carry a caption track.

It is a few-hits rule, and every hit is authored media: each `<audio>` and `<video>` in the app plays a file a user uploaded, and none of them has a caption track, since no caption source is produced for an upload.

## Why deferred

A caption track needs a source the app does not have. Generating captions for an upload is a transcription feature, and an empty `<track>` would satisfy the rule while captioning nothing. The list's comment in `vite/vueOptions.ts` names the rule among the accessibility rules that wait on a design.

## Revisit when

Uploaded audio or video gains a caption source, a transcription or an author-supplied track, as a change in `openspec/changes/`, or the app adds a media element whose file is not an upload. The rule is then named in the rollout of those media, after their sites pass `pnpm exec vize lint "**/*.vue"`.
