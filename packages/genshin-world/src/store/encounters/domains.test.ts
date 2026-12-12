import { useWorldDomainsStore } from "#src/store/encounters/domains";
import { useWorldSaveStore } from "#src/store/session/save";
import { startTestWorldSession } from "#src/store/session/session.fixture";
import { storeToRefs } from "pinia";
import { describe, expect, test } from "vitest";

describe(useWorldDomainsStore, () => {
  const DOMAIN_ID = "2";

  test("starts with the saved cleared domains and collects them into the save", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldDomainsStore = useWorldDomainsStore();
    const { clearedDomainIds } = storeToRefs(worldDomainsStore);
    const { start } = worldDomainsStore;
    const { toSave } = useWorldSaveStore();
    start({ clearedDomainIds: new Set([DOMAIN_ID]) });

    expect(clearedDomainIds.value).toStrictEqual(new Set([DOMAIN_ID]));
    expect(toSave().clearedDomains).toStrictEqual([DOMAIN_ID]);
  });

  test("collects a domain cleared in the session, and no domains while none is cleared", () => {
    expect.hasAssertions();

    startTestWorldSession();
    const worldDomainsStore = useWorldDomainsStore();
    const { clearedDomainIds } = storeToRefs(worldDomainsStore);
    const { start } = worldDomainsStore;
    const { toSave } = useWorldSaveStore();
    start({ clearedDomainIds: new Set() });

    expect(toSave().clearedDomains).toStrictEqual([]);

    clearedDomainIds.value = new Set([DOMAIN_ID]);

    expect(toSave().clearedDomains).toStrictEqual([DOMAIN_ID]);
  });
});
