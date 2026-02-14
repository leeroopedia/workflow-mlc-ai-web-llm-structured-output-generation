/**
 * Pre-built EBNF grammar strings for constrained decoding.
 *
 * These grammars define context-free languages that the model output must conform to.
 * They are passed to WebLLM's `response_format.grammar` field with `type: "grammar"`.
 */

/**
 * EBNF grammar that matches any valid JSON value (objects and arrays at the root).
 *
 * This is equivalent to `response_format: { type: "json_object" }` but defined
 * explicitly as an EBNF grammar, giving full control over the grammar definition.
 */
export const JSON_GRAMMAR = String.raw`
root ::= basic_array | basic_object
basic_any ::= basic_number | basic_string | basic_boolean | basic_null | basic_array | basic_object
basic_integer ::= ("0" | "-"? [1-9] [0-9]*) ".0"?
basic_number ::= ("0" | "-"? [1-9] [0-9]*) ("." [0-9]+)? ([eE] [+-]? [0-9]+)?
basic_string ::= (([\"] basic_string_1 [\"]))
basic_string_1 ::= "" | [^"\\\x00-\x1F] basic_string_1 | "\\" escape basic_string_1
escape ::= ["\\/bfnrt] | "u" [A-Fa-f0-9] [A-Fa-f0-9] [A-Fa-f0-9] [A-Fa-f0-9]
basic_boolean ::= "true" | "false"
basic_null ::= "null"
basic_array ::= "[" ("" | ws basic_any (ws "," ws basic_any)*) ws "]"
basic_object ::= "{" ("" | ws basic_string ws ":" ws basic_any ( ws "," ws basic_string ws ":" ws basic_any)*) ws "}"
ws ::= [ \n\t]*
`.trim();

/**
 * EBNF grammar that matches a comma-separated list of quoted strings.
 *
 * Example output: `"hello", "world", "foo"`
 */
export const STRING_LIST_GRAMMAR = String.raw`
root ::= basic_string (ws "," ws basic_string)*
basic_string ::= "\"" basic_string_content "\""
basic_string_content ::= "" | [^"\\\x00-\x1F] basic_string_content | "\\" escape basic_string_content
escape ::= ["\\/bfnrt] | "u" [A-Fa-f0-9] [A-Fa-f0-9] [A-Fa-f0-9] [A-Fa-f0-9]
ws ::= [ \t]*
`.trim();

/**
 * EBNF grammar for arithmetic expressions.
 *
 * Demonstrates non-JSON structured output. Matches expressions like `(1 + 2) * 3`.
 */
export const ARITHMETIC_GRAMMAR = String.raw`
root ::= expr
expr ::= term ((ws "+" ws term) | (ws "-" ws term))*
term ::= factor ((ws "*" ws factor) | (ws "/" ws factor))*
factor ::= number | "(" ws expr ws ")"
number ::= "-"? [0-9]+
ws ::= [ \t]*
`.trim();
