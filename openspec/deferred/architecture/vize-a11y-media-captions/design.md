# Vize rule: media has captions

Enabling vize's `a11y/media-has-caption`, which asks every `<audio>` and `<video>` to carry a caption track.

It is a few-hits rule, and every hit is media without a caption source. Two kinds of media play in the app. The file renderers and the file viewer play a file a user uploaded (`components/Message/Model/FileRenderer/Audio.vue`, `components/Message/Model/FileRenderer/Video.vue`, `components/Message/Model/Message/File/ViewerDialog.vue`), and none of them has a caption track, since no caption source is produced for an upload. The call components play a live WebRTC camera or screen feed bound to `srcObject` (`components/Message/Content/Call/Participant/Tile.vue`, `components/Message/Content/Call/ScreenShare/Stage.vue`, `components/Message/Content/Call/PreJoin/CameraPreview.vue`), which has no file to caption and no caption source either.

## Why deferred

A caption track needs a source the app does not have. Generating captions for an upload or a live feed is a transcription feature, and an empty `<track>` would satisfy the rule while captioning nothing. The list's comment in `vite/vueOptions.ts` names the rule among the accessibility rules that wait on a design.

## Revisit when

Uploaded audio or video gains a caption source, a transcription or an author-supplied track, or a call's live feed gains a live caption source, as a change in `openspec/changes/`. The rule is then named in the rollout of those media, after their sites pass `pnpm exec vize lint "**/*.vue"`.
