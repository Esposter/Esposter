# `"scriptsComments"`

Read when a root or package script is shaped by something that should later be undone, and the manifest has to say so.

Each key of the **`"scriptsComments"`** object holds one `@TODO:` string in the `todos` skill's form ("The form") — the link to what ends it, then what
to restore — and that is **all** the object holds: why a script is shaped as it is lives in this skill's command tables and
the spec that owns it, where the reasoning already sits, so a copy in the manifest is a second one that drifts.

```json
{ "scriptsComments": { "build": "@TODO: <upstream issue URL> — remove the temporary build step when the fix ships" } }
```
