import type { MjmlBlockTypeDefinition } from "#src/models/MjmlBlockTypeDefinition";
import type { MjmlDocument } from "#src/models/MjmlDocument";
import type { MjmlTextProps } from "#src/models/MjmlTextProps";
import type { TestLeafNode } from "#src/services/constants.test";

import { MjmlNodeType } from "#src/models/MjmlNodeType";
import {
  TEST_BODY_CHILDREN_SCHEMA,
  TEST_BUTTON_ID,
  TEST_CHILDREN,
  TEST_COLUMN_ID,
  TEST_IMAGE_ID,
  TEST_MAX_NODES,
  TEST_REGISTRY,
  TEST_RENDER_OPTIONS,
  TEST_RICH_TEXT,
  TEST_SECTION_ID,
  TEST_TEXT_ID,
  TEST_WRAPPER_ID,
} from "#src/services/constants.test";
import { createMjmlDocumentSchema } from "#src/services/createMjmlDocumentSchema";
import { createMjmlRegistry } from "#src/services/createMjmlRegistry";
import { renderMjmlDocument } from "#src/services/renderMjmlDocument";
import mjml2html from "mjml";
import { v7 } from "uuid";
import { describe, expect, test } from "vitest";
import { z } from "zod";

// A section of one column holding one text, with the props given set on that text
const createTextSection = (textProps: Partial<MjmlTextProps> = {}) => ({
  props: {
    children: [
      {
        props: {
          children: [{ props: { content: { text: "Hi" }, id: TEST_TEXT_ID, ...textProps }, type: MjmlNodeType.Text }],
          id: TEST_COLUMN_ID,
        },
        type: MjmlNodeType.Column,
      },
    ],
    id: TEST_SECTION_ID,
  },
  type: MjmlNodeType.Section,
});

describe(renderMjmlDocument, () => {
  const EMAIL_DOCUMENT: MjmlDocument = {
    content: [
      {
        props: {
          children: [
            {
              props: {
                children: [
                  { props: { content: { text: "Hi" }, id: TEST_TEXT_ID }, type: MjmlNodeType.Text },
                  {
                    props: { content: "Go", href: 'https://example.com/?a=1&b="2"', id: TEST_BUTTON_ID },
                    type: MjmlNodeType.Button,
                  },
                  {
                    props: { alt: "A cat", id: TEST_IMAGE_ID, src: "https://example.com/a.png" },
                    type: MjmlNodeType.Image,
                  },
                ],
                id: TEST_COLUMN_ID,
              },
              type: MjmlNodeType.Column,
            },
          ],
          id: TEST_SECTION_ID,
        },
        type: MjmlNodeType.Section,
      },
    ],
    root: { props: { lang: "", title: "" } },
  };

  test("rendering where there is no document object model", () => {
    expect.hasAssertions();

    expect(Reflect.has(globalThis, "document")).toBe(false);

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse({
      content: [createTextSection()],
      root: { props: { lang: "", title: "" } },
    });

    expect(renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS)).toStrictEqual({
      attributes: {},
      children: [
        {
          attributes: {},
          children: [
            {
              attributes: {},
              children: [
                {
                  attributes: {},
                  children: [{ attributes: {}, content: "Hi", tagName: "mj-text" }],
                  tagName: "mj-column",
                },
              ],
              tagName: "mj-section",
            },
          ],
          tagName: "mj-body",
        },
      ],
      tagName: "mjml",
    });
  });

  test("an attribute holding a quote is escaped once", async () => {
    expect.hasAssertions();

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse(
      EMAIL_DOCUMENT,
    );
    const { html } = await mjml2html(renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS), {
      validationLevel: "strict",
    });

    await expect(html).toMatchFileSnapshot("escapedQuote.snapshot.html");
  });

  test("a valid email compiles under strict validation", async () => {
    expect.hasAssertions();

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse(
      EMAIL_DOCUMENT,
    );
    const { errors } = await mjml2html(renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS), {
      validationLevel: "strict",
    });

    expect(errors).toStrictEqual([]);
  });

  test("stamping writes an id that holds a quote as an escaped css class", () => {
    expect.hasAssertions();

    const id = 'id"1';
    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse({
      content: [{ props: { children: [], id }, type: MjmlNodeType.Section }],
      root: { props: { lang: "", title: "" } },
    });

    expect(renderMjmlDocument(document, TEST_REGISTRY, { context: undefined, isStampingIds: true })).toStrictEqual({
      attributes: {},
      children: [
        {
          attributes: {},
          children: [{ attributes: { "css-class": "id&quot;1" }, children: [], tagName: "mj-section" }],
          tagName: "mj-body",
        },
      ],
      tagName: "mjml",
    });
  });

  test("#56 #268 #304 #307 a section and a wrapper take full-width and compile", async () => {
    expect.hasAssertions();

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse({
      content: [
        {
          props: {
            children: [
              {
                props: {
                  children: [
                    {
                      props: {
                        children: [{ props: { content: { text: "Hi" }, id: TEST_TEXT_ID }, type: MjmlNodeType.Text }],
                        id: TEST_COLUMN_ID,
                      },
                      type: MjmlNodeType.Column,
                    },
                  ],
                  "full-width": "full-width",
                  id: TEST_SECTION_ID,
                },
                type: MjmlNodeType.Section,
              },
            ],
            "full-width": "full-width",
            id: TEST_WRAPPER_ID,
          },
          type: MjmlNodeType.Wrapper,
        },
      ],
      root: { props: { lang: "", title: "" } },
    });
    const json = renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS);

    expect(json).toStrictEqual({
      attributes: {},
      children: [
        {
          attributes: {},
          children: [
            {
              attributes: { "full-width": "full-width" },
              children: [
                {
                  attributes: { "full-width": "full-width" },
                  children: [
                    {
                      attributes: {},
                      children: [{ attributes: {}, content: "Hi", tagName: "mj-text" }],
                      tagName: "mj-column",
                    },
                  ],
                  tagName: "mj-section",
                },
              ],
              tagName: "mj-wrapper",
            },
          ],
          tagName: "mj-body",
        },
      ],
      tagName: "mjml",
    });

    const { errors } = await mjml2html(json, { validationLevel: "strict" });

    expect(errors).toStrictEqual([]);
  });

  test("#184 #150 #185 a section in a wrapper compiles with no body of its own", async () => {
    expect.hasAssertions();

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse({
      content: [
        {
          props: {
            children: [
              {
                props: {
                  children: [
                    {
                      props: {
                        children: [
                          {
                            props: {
                              children: [
                                { props: { content: { text: "Hi" }, id: TEST_TEXT_ID }, type: MjmlNodeType.Text },
                              ],
                              id: TEST_COLUMN_ID,
                            },
                            type: MjmlNodeType.Column,
                          },
                        ],
                        id: v7(),
                      },
                      type: MjmlNodeType.Group,
                    },
                  ],
                  id: TEST_SECTION_ID,
                },
                type: MjmlNodeType.Section,
              },
            ],
            id: TEST_WRAPPER_ID,
          },
          type: MjmlNodeType.Wrapper,
        },
      ],
      root: { props: { lang: "", title: "" } },
    });
    const { errors, html } = await mjml2html(renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS), {
      validationLevel: "strict",
    });

    expect(errors).toStrictEqual([]);
    await expect(html).toMatchFileSnapshot("sectionInWrapper.snapshot.html");
  });

  test("#35 #4 #118 #124 #207 #208 #248 #249 #284 #351 #370 #371 a head's font, preview and style reach the compiled email", async () => {
    expect.hasAssertions();

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse({
      content: [
        {
          props: { children: [createTextSection({ "font-family": "Test" })], id: TEST_WRAPPER_ID },
          type: MjmlNodeType.Wrapper,
        },
      ],
      root: {
        props: {
          fonts: [{ href: "https://fonts.example.com/a.css", name: "Test" }],
          lang: "",
          preview: "Preview",
          styles: [{ css: ".a{color:red}", inline: false }],
          title: "",
        },
      },
    });
    const { html } = await mjml2html(renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS), {
      validationLevel: "strict",
    });

    await expect(html).toMatchFileSnapshot("headEmail.snapshot.html");
  });

  test("#388 #269 #358 #367 #368 mj-attributes applies, and MJML's defaults fill what a node sets none", async () => {
    expect.hasAssertions();

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse({
      content: [{ props: { children: [createTextSection()], id: TEST_WRAPPER_ID }, type: MjmlNodeType.Wrapper }],
      root: { props: { attributes: { "mj-all": { "font-family": "Arial" } }, lang: "", title: "" } },
    });
    const { html } = await mjml2html(renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS), {
      validationLevel: "strict",
    });

    await expect(html).toMatchFileSnapshot("attributesCascade.snapshot.html");
  });

  test("#202 a body width caps the email at the width it sets", async () => {
    expect.hasAssertions();

    const document = createMjmlDocumentSchema(TEST_REGISTRY, TEST_BODY_CHILDREN_SCHEMA, TEST_MAX_NODES).parse({
      content: [createTextSection()],
      root: { props: { body: { width: "800px" }, lang: "", title: "" } },
    });
    const { html } = await mjml2html(renderMjmlDocument(document, TEST_REGISTRY, TEST_RENDER_OPTIONS), {
      validationLevel: "strict",
    });

    await expect(html).toMatchFileSnapshot("bodyWidth.snapshot.html");
  });

  test("a consumer's leaf type renders with the context the render is given", () => {
    expect.hasAssertions();

    const origin = "https://example.com";
    const inviteType = {
      allowedAttributes: {},
      defaultAttributes: {},
      formSchema: z.strictObject({}),
      hasAlternativeText: false,
      propsSchema: z.strictObject({}),
      render: (_node, _slots, context) => ({ attributes: { href: context }, content: "", tagName: "mj-button" }),
      slots: {},
      type: "test-leaf",
    } satisfies MjmlBlockTypeDefinition<TestLeafNode, string>;
    const registry = createMjmlRegistry({ children: TEST_CHILDREN, leafTypes: [inviteType], richText: TEST_RICH_TEXT });
    const document: MjmlDocument = {
      content: [
        {
          props: {
            children: [
              {
                props: { children: [{ props: { id: TEST_TEXT_ID }, type: inviteType.type }], id: TEST_COLUMN_ID },
                type: MjmlNodeType.Column,
              },
            ],
            id: TEST_SECTION_ID,
          },
          type: MjmlNodeType.Section,
        },
      ],
      root: { props: { lang: "", title: "" } },
    };

    expect(renderMjmlDocument(document, registry, { context: origin, isStampingIds: false })).toStrictEqual({
      attributes: {},
      children: [
        {
          attributes: {},
          children: [
            {
              attributes: {},
              children: [
                {
                  attributes: {},
                  children: [{ attributes: { href: origin }, content: "", tagName: "mj-button" }],
                  tagName: "mj-column",
                },
              ],
              tagName: "mj-section",
            },
          ],
          tagName: "mj-body",
        },
      ],
      tagName: "mjml",
    });
  });
});
