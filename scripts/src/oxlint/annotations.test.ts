import { setupPluginSuite } from "#src/services/oxlint/shared/setupPluginSuite.test";
import { describe } from "vitest";

describe("annotations", () => {
  const RULE = "annotations/no-inferrable-types";
  // The fixture text of a template with a substitution, built apart so the lint reads no placeholder in a plain string
  const INTERPOLATED = ["`a$", "{outer}`"].join("");
  const FIXTURES = [
    // An annotation the compiler infers on its own is redundant, wherever the declaration sits.
    { fixed: "export let x = 1;", name: "redundantLetNumber", source: "export let x: number = 1;", violations: 1 },
    { name: "redundantNull", source: "export const x: null = null;", violations: 1 },
    { name: "redundantUndefined", source: "export const x: undefined = undefined;", violations: 1 },
    // A `const` takes the literal type its initializer spells, so removing a widening keyword over a literal narrows
    // The declaration from `number` to `1`, and the annotation stays.
    { name: "constNumberLiteral", source: "export const x: number = 1;", violations: 0 },
    { name: "constStringLiteral", source: `export const x: string = "a";`, violations: 0 },
    { name: "constPlainTemplate", source: "export const x: string = `a`;", violations: 0 },
    { name: "constBooleanLiteral", source: "export const x: boolean = true;", violations: 0 },
    { name: "constSignedNumber", source: "export const x: number = -1;", violations: 0 },
    { name: "constBigintLiteral", source: "export const x: bigint = 1n;", violations: 0 },
    {
      name: "unexportedConstNumberLiteral",
      source: "const n: number = 1;\nif (n === 2) {}\nexport {};",
      violations: 0,
    },
    // The compiler asks for an annotation only on an export, so a file's own declaration keeps the stock rule's reach.
    { name: "unexportedRegex", source: "const pattern: RegExp = /a/u;\nexport { pattern };", violations: 1 },
    {
      name: "unexportedTemplate",
      source: `export declare const outer: string;\nconst text: string = ${INTERPOLATED};\nexport { text };`,
      violations: 1,
    },
    { name: "unexportedCall", source: `const x: number = Number("1");\nexport { x };`, violations: 1 },
    // A template with a substitution is typed as `string` where the position widens, so no annotation is asked for.
    {
      name: "letTemplate",
      source: `export declare const outer: string;\nexport let text: string = ${INTERPOLATED};`,
      violations: 1,
    },
    {
      fixed: "export const f = (a = 1) => a;",
      name: "parameterLiteral",
      source: "export const f = (a: number = 1) => a;",
      violations: 1,
    },
    {
      name: "parameterTemplate",
      source: `export declare const outer: string;\nexport const f = (text: string = ${INTERPOLATED}) => text;`,
      violations: 1,
    },
    {
      name: "nestedFunctionParameter",
      source: "export const f = () => (value: number = Infinity) => value;",
      violations: 1,
    },
    {
      name: "internalFunctionParameter",
      source: "const f = (a: number = Infinity) => a;\nexport { f };",
      violations: 1,
    },
    {
      name: "mutableTemplateProperty",
      source: `export declare const outer: string;\nexport class A { text: string = ${INTERPOLATED}; }`,
      violations: 1,
    },
    {
      name: "privateRegexProperty",
      source: "export class A { #pattern: RegExp = /a/u; get pattern() { return this.#pattern; } }",
      violations: 1,
    },
    // What the compiler asks an export to annotate stays annotated: it cannot type these from the declaration alone.
    { name: "exportedRegex", source: "export const x: RegExp = /a/u;", violations: 0 },
    { name: "exportedRegexpConstructor", source: `export const x: RegExp = new RegExp("a", "u");`, violations: 0 },
    { name: "exportedRegexpCall", source: `export const x: RegExp = RegExp("a", "u");`, violations: 0 },
    {
      name: "exportedInterpolatedTemplate",
      source: `export declare const outer: string;\nexport const x: string = ${INTERPOLATED};`,
      violations: 0,
    },
    {
      name: "exportedStringCall",
      source: "export declare const outer: string;\nexport const x: string = String(outer);",
      violations: 0,
    },
    { name: "exportedNumberCall", source: `export const x: number = Number("1");`, violations: 0 },
    { name: "exportedBooleanCall", source: `export const x: boolean = Boolean("1");`, violations: 0 },
    {
      name: "exportedNegation",
      source: "export declare const flag: boolean;\nexport const x: boolean = !flag;",
      violations: 0,
    },
    { name: "exportedInfinity", source: "export const x: number = Infinity;", violations: 0 },
    { name: "exportedNegativeInfinity", source: "export const x: number = -Infinity;", violations: 0 },
    { name: "exportedSymbol", source: `export const x: symbol = Symbol("a");`, violations: 0 },
    { name: "exportedBigintCall", source: "export const x: bigint = BigInt(1);", violations: 0 },
    { name: "exportedVoid", source: "export const x: undefined = void 0;", violations: 0 },
    {
      name: "exportedTypeof",
      source: "export declare const outer: string;\nexport const x: string = typeof outer;",
      violations: 0,
    },
    { name: "exportedLetRegex", source: "export let x: RegExp = /a/u;", violations: 0 },
    { name: "exportedParameterCall", source: `export const f = (a: number = Number("1")) => a;`, violations: 0 },
    {
      name: "exportedFunctionParameter",
      source: "export function f(a: number = Infinity) { return a; }",
      violations: 0,
    },
    {
      name: "exportedDefaultFunctionParameter",
      source: "export default function (a: number = Infinity) { return a; }",
      violations: 0,
    },
    {
      name: "exportedFunctionExpressionParameter",
      source: "export const f = function (a: number = Infinity) { return a; };",
      violations: 0,
    },
    {
      name: "exportedObjectMethodParameter",
      source: "export const o = { f(a: number = Infinity) { return a; } };",
      violations: 0,
    },
    { name: "classMethodParameter", source: "export class A { f(a: number = Infinity) { return a; } }", violations: 0 },
    { name: "classRegexProperty", source: "export class A { pattern: RegExp = /a/u; }", violations: 0 },
    { name: "classCallProperty", source: `export class A { count: number = Number("1"); }`, violations: 0 },
    // A readonly property keeps its literal type only through the annotation, so the stock rule never reads it.
    { name: "readonlyProperty", source: "export class A { readonly count: number = 1; }", violations: 0 },
    // An initializer that is no literal of the annotated type is not redundant at all.
    { name: "operatorInitializer", source: "export const x: number = 1 + 2;", violations: 0 },
    {
      name: "referenceInitializer",
      source: "export declare const value: string;\nexport const x: string = value;",
      violations: 0,
    },
    // A literal type is redundant only on a `const`, where the literal is already the inferred type. On a `let` or a
    // Parameter default the annotation keeps it narrower than the `string` the initializer would give.
    {
      fixed: `export const x = "a";`,
      name: "redundantLiteralType",
      source: `export const x: "a" = "a";`,
      violations: 1,
    },
    { name: "letLiteralType", source: `export let x: "a" = "a";`, violations: 0 },
    { name: "parameterLiteralType", source: `export const f = (a: "a" = "a") => a;`, violations: 0 },
    { name: "unionLiteralType", source: `export const x: "a" | "b" = "a";`, violations: 0 },
    { name: "noAnnotation", source: "export const x = 1;", violations: 0 },
  ];
  setupPluginSuite({ fixtures: FIXTURES, plugin: "annotations", rules: [RULE] });
});
