# Todo Attachments

Microsoft To Do lets a task's detail view **Add a file**, any type, "limited to 25 MB per task", and shows each file in the task ([Add files to your tasks](https://support.microsoft.com/en-us/todo/add-files-to-your-tasks)).

## Why deferred

A file on a todo is a blob the resource owns, counted against its storage and removed with it — the [resource file assets](../../../specs/resource/resource-file-assets/design.md) path, which the Note's [images](../../../specs/resource/note-images/design.md) are the first content type to write into from inside the content. That path now has its content-side writer, so what is left is the todo's own surface for a file, and no reader has asked for it. Meanwhile a todo's notes take a link to wherever the file already lives, which is To Do's own advice for a Microsoft 365 file.

## Revisit when

A reader asks to keep a file with a task.
