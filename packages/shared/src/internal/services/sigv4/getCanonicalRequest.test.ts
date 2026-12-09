import { UNSIGNED_PAYLOAD } from "#src/internal/services/sigv4/constants";
import { getCanonicalRequest } from "#src/internal/services/sigv4/getCanonicalRequest";
import { describe, expect, test } from "vitest";

describe(getCanonicalRequest, () => {
  test("keeps a literal plus in an S3 path as a plus, which S3 never reads as a space", () => {
    expect.hasAssertions();

    const { canonicalRequest } = getCanonicalRequest(
      "GET",
      new URL("https://a.example.com/a+b.txt"),
      new Headers(),
      UNSIGNED_PAYLOAD,
    );

    expect(canonicalRequest).toBe(
      ["GET", "/a%2Bb.txt", "", "host:a.example.com", "", "host", UNSIGNED_PAYLOAD].join("\n"),
    );
  });

  test("keeps a pair with an empty name, since the request sends it and S3 signs it", () => {
    expect.hasAssertions();

    const { canonicalQuery } = getCanonicalRequest(
      "GET",
      new URL("https://a.example.com/a?=v"),
      new Headers(),
      UNSIGNED_PAYLOAD,
    );

    expect(canonicalQuery).toBe("=v");
  });

  test("keeps every pair of a repeated query name, sorted by value", () => {
    expect.hasAssertions();

    const { canonicalQuery } = getCanonicalRequest(
      "GET",
      new URL("https://a.example.com/?b=2&b=1&a="),
      new Headers(),
      UNSIGNED_PAYLOAD,
    );

    expect(canonicalQuery).toBe("a=&b=1&b=2");
  });
});
