import type { CreateMessageInput } from "#shared/models/db/message/CreateMessageInput";
import type { ComposerTarget } from "#src/models/message/ComposerTarget";
import type { Editor } from "@tiptap/core";

import { CodeBlockExtension } from "#src/services/message/CodeBlockExtension";
import { CustomEmojiExtension } from "#src/services/message/CustomEmojiExtension";
import { EmojiExtension } from "#src/services/message/EmojiExtension";
import { MentionExtension } from "#src/services/message/MentionExtension";
import { SpoilerExtension } from "#src/services/message/SpoilerExtension";
import { useDataStore } from "#src/store/message/data";
import { useInputStore } from "#src/store/message/input/index";
import { useReplyStore } from "#src/store/message/input/reply";
import { useUploadFileStore } from "#src/store/message/input/uploadFile";
import { useThreadStore } from "#src/store/message/thread";
import { MessageType } from "@esposter/db-schema";

// Everything a composer needs that does not depend on which composer it is — the room's and the thread pane's
// Differ only in their target, the room's extra slash-command extension, and the header above the editor
export const useComposer = async (target: MaybeRefOrGetter<ComposerTarget>) => {
  const dataStore = useDataStore();
  const { items } = storeToRefs(dataStore);
  const { sendMessage } = dataStore;
  const threadStore = useThreadStore();
  const { threadMessages } = storeToRefs(threadStore);
  const inputStore = useInputStore();
  const { checkIsInputValid, getComposerInput } = inputStore;
  const uploadFileStore = useUploadFileStore();
  const { getComposerFiles } = uploadFileStore;
  const replyStore = useReplyStore();
  const { replyToId } = storeToRefs(replyStore);
  const uploadFiles = useUploadFiles(() => toValue(target));
  // One send for both composers: the room's own, and the thread pane's, which differ only in whose text and
  // Attachments they take and in what the reply points at. A pane send always replies to the thread root — that
  // Is what puts it in the thread rather than merely in the room — where the room composer replies to whatever
  // The user last picked Reply on, if anything
  const sendComposerMessage = async (editor: Editor, composerTarget: ComposerTarget) => {
    const { roomId, threadRootId } = composerTarget;
    if (!roomId || !checkIsInputValid(composerTarget, editor, true)) return;

    const input: CreateMessageInput = {
      files: getComposerFiles(composerTarget),
      message: getComposerInput(composerTarget),
      replyToId: threadRootId || replyToId.value || null,
      roomId,
      type: MessageType.Message,
    };
    await sendMessage(input, editor, composerTarget);
  };
  // A thread pane's composer edits its thread's replies, and the room's composer the room's messages
  const keyboardExtension = await useKeyboardShortcutsExtension(
    (editor) => sendComposerMessage(editor, toValue(target)),
    () => (toValue(target).threadRootId ? threadMessages.value : items.value),
  );
  const extensions = [
    keyboardExtension,
    CodeBlockExtension,
    EmojiExtension,
    CustomEmojiExtension,
    SpoilerExtension,
    MentionExtension,
  ];
  return { extensions, sendComposerMessage, uploadFiles };
};
