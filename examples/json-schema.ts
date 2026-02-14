/**
 * Example: JSON Schema — generate JSON conforming to a specific schema.
 *
 * The model output is constrained at the token level to match the provided
 * JSON Schema. This guarantees the output has the correct fields, types, and
 * enum values — no retry loops or post-processing needed.
 *
 * Usage: Open examples/json-schema.html in a WebGPU-capable browser.
 */

import { createEngine, DEFAULT_MODEL_ID } from "../src/engine/create-engine";
import { generateStructured } from "../src/inference/structured-completion";
import {
  buildJsonSchema,
  CHARACTER_PROFILE_SCHEMA,
  SIMPLE_FIELDS_SCHEMA,
} from "../src/schemas/json-schema-builder";
import { setLabel, formatJson, formatUsageStats } from "../src/utils/ui";

/**
 * Demonstrates a simple schema with primitive fields.
 */
async function simpleSchemaExample(
  engine: Awaited<ReturnType<typeof createEngine>>,
): Promise<void> {
  setLabel("status", "Running simple schema example...");

  // Step 1: Define the schema
  const schema = buildJsonSchema(SIMPLE_FIELDS_SCHEMA);

  // Step 3: Configure a request with the schema constraint
  // Step 4: Execute constrained inference
  const result = await generateStructured(engine, {
    mode: "json_schema",
    schema,
    messages: [
      {
        role: "user",
        content:
          "Generate a JSON object containing three fields: an integer field named size, " +
          "a boolean field named is_accepted, and a float field named num.",
      },
    ],
    maxTokens: 128,
  });

  // Step 5: Parse the guaranteed-valid output
  const content = result.choices[0].message.content!;
  const parsed = JSON.parse(content);

  setLabel("output-simple", formatJson(parsed));

  if (result.usage) {
    setLabel("stats-simple", formatUsageStats(result.usage));
  }
}

/**
 * Demonstrates a complex schema with nested objects and enum constraints.
 */
async function complexSchemaExample(
  engine: Awaited<ReturnType<typeof createEngine>>,
): Promise<void> {
  setLabel("status", "Running complex schema example...");

  // Step 1: Define a rich schema with enums and nested objects
  const schema = buildJsonSchema(CHARACTER_PROFILE_SCHEMA);

  // Step 3 + 4: Configure and execute
  const result = await generateStructured(engine, {
    mode: "json_schema",
    schema,
    messages: [
      {
        role: "user",
        content:
          "Hermione Granger is a character in Harry Potter. Please fill in the following " +
          "information about this character in JSON format. " +
          "Name is a string of character name. House is one of Gryffindor, Hufflepuff, " +
          "Ravenclaw, Slytherin. Blood status is one of Pure-blood, Half-blood, Muggle-born. " +
          "Occupation is one of Student, Professor, Ministry of Magic, Other. " +
          "Wand is an object with wood, core, and length. Alive is a boolean. " +
          "Patronus is a string.",
      },
    ],
    maxTokens: 256,
  });

  // Step 5: Parse output — guaranteed to match CHARACTER_PROFILE_SCHEMA
  const content = result.choices[0].message.content!;
  const parsed = JSON.parse(content);

  setLabel("output-complex", formatJson(parsed));

  if (result.usage) {
    setLabel("stats-complex", formatUsageStats(result.usage));
  }
}

/**
 * Demonstrates defining a schema inline as a raw JSON string.
 */
async function inlineSchemaExample(
  engine: Awaited<ReturnType<typeof createEngine>>,
): Promise<void> {
  setLabel("status", "Running inline schema example...");

  // Step 1: Define schema directly as a JSON string
  const schema = JSON.stringify({
    type: "object",
    properties: {
      city: { type: "string", description: "City name" },
      country: { type: "string", description: "Country name" },
      population: { type: "integer", description: "Approximate population" },
      landmarks: {
        type: "array",
        items: { type: "string" },
        description: "Notable landmarks",
      },
    },
    required: ["city", "country", "population", "landmarks"],
  });

  const result = await generateStructured(engine, {
    mode: "json_schema",
    schema,
    messages: [
      {
        role: "user",
        content:
          "Provide information about Paris, France in JSON format including " +
          "the city name, country, approximate population, and a list of notable landmarks.",
      },
    ],
    maxTokens: 256,
  });

  const content = result.choices[0].message.content!;
  const parsed = JSON.parse(content);

  setLabel("output-inline", formatJson(parsed));

  if (result.usage) {
    setLabel("stats-inline", formatUsageStats(result.usage));
  }
}

async function main(): Promise<void> {
  setLabel("status", "Loading model...");

  // Step 2: Create the engine (shared across all examples)
  const engine = await createEngine({
    modelId: DEFAULT_MODEL_ID,
    onProgress: (report) => setLabel("status", report.text),
  });

  await simpleSchemaExample(engine);
  await complexSchemaExample(engine);
  await inlineSchemaExample(engine);

  setLabel("status", "All examples complete!");
}

main().catch((err) => {
  setLabel("status", `Error: ${err.message}`);
  console.error(err);
});
