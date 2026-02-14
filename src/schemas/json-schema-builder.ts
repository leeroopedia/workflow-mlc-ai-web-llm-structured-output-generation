/**
 * JSON Schema builder utilities for defining structured output constraints.
 *
 * Provides helper functions to construct JSON Schema strings that can be passed
 * to WebLLM's `response_format.schema` field to constrain model output.
 */

/** Standard JSON Schema property types. */
export type SchemaType =
  | "string"
  | "number"
  | "integer"
  | "boolean"
  | "object"
  | "array";

/** A single property definition within a JSON Schema object. */
export interface PropertyDef {
  type: SchemaType;
  description?: string;
  enum?: string[];
  items?: PropertyDef;
  properties?: Record<string, PropertyDef>;
  required?: string[];
}

/** Top-level JSON Schema definition for an object. */
export interface SchemaDef {
  type: "object";
  properties: Record<string, PropertyDef>;
  required?: string[];
  title?: string;
}

/**
 * Builds a JSON Schema string from a schema definition object.
 *
 * @param schema - The schema definition
 * @returns A JSON string representing the schema, suitable for `response_format.schema`
 *
 * @example
 * ```ts
 * const schema = buildJsonSchema({
 *   type: "object",
 *   properties: {
 *     name: { type: "string" },
 *     age: { type: "integer" },
 *   },
 *   required: ["name", "age"],
 * });
 * ```
 */
export function buildJsonSchema(schema: SchemaDef): string {
  return JSON.stringify(schema);
}

/**
 * Pre-built schema: a simple key-value object with primitive fields.
 *
 * Useful for extracting structured data with known field names and types.
 */
export const SIMPLE_FIELDS_SCHEMA: SchemaDef = {
  type: "object",
  properties: {
    size: { type: "integer", description: "An integer value" },
    is_accepted: { type: "boolean", description: "A boolean flag" },
    num: { type: "number", description: "A floating-point number" },
  },
  required: ["size", "is_accepted", "num"],
  title: "SimpleFields",
};

/**
 * Pre-built schema: a character profile with nested objects and enums.
 *
 * Demonstrates enum constraints, nested object properties, and mixed types.
 */
export const CHARACTER_PROFILE_SCHEMA: SchemaDef = {
  type: "object",
  properties: {
    name: { type: "string", description: "Character name" },
    house: {
      type: "string",
      description: "Which house the character belongs to",
      enum: ["Gryffindor", "Hufflepuff", "Ravenclaw", "Slytherin"],
    },
    blood_status: {
      type: "string",
      description: "Blood status classification",
      enum: ["Pure-blood", "Half-blood", "Muggle-born"],
    },
    occupation: {
      type: "string",
      description: "Primary occupation",
      enum: ["Student", "Professor", "Ministry of Magic", "Other"],
    },
    wand: {
      type: "object",
      properties: {
        wood: { type: "string" },
        core: { type: "string" },
        length: { type: "number" },
      },
      required: ["wood", "core", "length"],
    },
    alive: { type: "boolean" },
    patronus: { type: "string" },
  },
  required: [
    "name",
    "house",
    "blood_status",
    "occupation",
    "wand",
    "alive",
    "patronus",
  ],
  title: "CharacterProfile",
};
