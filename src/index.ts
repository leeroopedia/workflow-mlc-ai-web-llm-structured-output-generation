/**
 * Main entry point for the WebLLM Structured Output Generation workflow.
 *
 * Re-exports all public APIs from the library modules.
 */

export { createEngine, RECOMMENDED_MODELS, DEFAULT_MODEL_ID } from "./engine/create-engine";
export type { EngineConfig, ProgressCallback } from "./engine/create-engine";

export {
  generateStructured,
  generateStructuredStream,
} from "./inference/structured-completion";
export type {
  ConstraintMode,
  StructuredCompletionConfig,
  JsonModeConfig,
  JsonSchemaConfig,
  EbnfGrammarConfig,
  AnyStructuredConfig,
} from "./inference/structured-completion";

export {
  buildJsonSchema,
  SIMPLE_FIELDS_SCHEMA,
  CHARACTER_PROFILE_SCHEMA,
} from "./schemas/json-schema-builder";
export type { SchemaDef, PropertyDef, SchemaType } from "./schemas/json-schema-builder";

export { JSON_GRAMMAR, STRING_LIST_GRAMMAR, ARITHMETIC_GRAMMAR } from "./schemas/ebnf-grammars";

export { setLabel, appendToLabel, formatJson, formatUsageStats } from "./utils/ui";
