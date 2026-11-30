import type { SerializableValue } from "@esposter/db-schema";

import { getInvalidValueError } from "#src/services/message/filter/getInvalidValueError";
import { useRoomStore } from "#src/store/message/room/index";
import { useUserStore } from "#src/store/message/user/index";
import { FilterType, filterTypeAuthorTypeSchema } from "@esposter/db-schema";
import { checkIsBlankText, exhaustiveGuard, uncapitalize } from "@esposter/shared";

// `functionName` is the public function the value was read for, so a refused value names the caller's function
export const getDisplayValue = (type: FilterType, value: SerializableValue, functionName: string) => {
  switch (type) {
    case FilterType.After:
    case FilterType.Before:
    case FilterType.During:
      if (value instanceof Date) return value.toLocaleDateString();
      else if (typeof value === "string") return new Date(value).toLocaleDateString();
      else throw getInvalidValueError(functionName, value);
    case FilterType.Pinned:
      if (typeof value !== "boolean") throw getInvalidValueError(functionName, value);
      return String(value);
    case FilterType.AuthorType: {
      const parsedAuthorType = filterTypeAuthorTypeSchema.safeParse(value);
      if (!parsedAuthorType.success) throw getInvalidValueError(functionName, value);
      return uncapitalize(parsedAuthorType.data);
    }
    case FilterType.From:
    case FilterType.Mentions: {
      if (typeof value !== "string") throw getInvalidValueError(functionName, value);

      const userStore = useUserStore();
      const { getRoomMemberName } = userStore;
      const roomStore = useRoomStore();
      const { currentRoomId } = storeToRefs(roomStore);
      const name = getRoomMemberName(currentRoomId.value, value);
      return checkIsBlankText(name) ? value : name;
    }
    case FilterType.Has:
      if (typeof value !== "string") throw getInvalidValueError(functionName, value);
      return uncapitalize(value);
    case FilterType.In: {
      if (typeof value !== "string") throw getInvalidValueError(functionName, value);

      const roomStore = useRoomStore();
      const { rooms } = storeToRefs(roomStore);
      const room = rooms.value.find(({ id }) => id === value);
      return room?.name ?? value;
    }
    default:
      return exhaustiveGuard(type);
  }
};
