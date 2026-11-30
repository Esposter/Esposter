import { PAGE_TITLE_SEPARATOR } from "#shared/services/app/constants";
import { MESSAGE_DISPLAY_NAME } from "#shared/services/message/constants";
import { getPageTitle } from "#src/services/app/getPageTitle";
import { SITE_NAME } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(getPageTitle, () => {
  test("takes the page's own name, the last part of a title the site and product come before", () => {
    expect.hasAssertions();

    const pageName = " ";

    expect(
      getPageTitle(`${SITE_NAME}${PAGE_TITLE_SEPARATOR}${MESSAGE_DISPLAY_NAME}${PAGE_TITLE_SEPARATOR}${pageName}`),
    ).toBe(pageName);
  });
});
