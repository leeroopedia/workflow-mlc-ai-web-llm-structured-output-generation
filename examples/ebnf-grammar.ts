/**
 * Example: EBNF Grammar — constrain output to an arbitrary context-free grammar.
 *
 * EBNF grammars provide maximum flexibility for non-JSON structured output.
 * The model output is constrained at the token level to match the specified grammar.
 *
 * Usage: Open examples/ebnf-grammar.html in a WebGPU-capable browser.
 */

import { createEngine, DEFAULT_MODEL_ID } from "../src/engine/create-engine";
import {
  generateStructured,
  generateStructuredStream,
} from "../src/inference/structured-completion";
import { JSON_GRAMMAR } from "../src/schemas/ebnf-grammars";
import { setLabel, appendToLabel, formatUsageStats } from "../src/utils/ui";

/**
 * Demonstrates EBNF grammar mode with a JSON grammar.
 *
 * This is functionally similar to JSON mode but uses an explicit EBNF grammar
 * definition, showing how to use custom grammars for structured output.
 */
async function jsonGrammarExample(
  engine: Awaited<ReturnType<typeof createEngine>>,
): Promise<void> {
  setLabel("status", "Running EBNF JSON grammar example...");

  // Step 1: Use the pre-built JSON EBNF grammar
  // Step 3: Configure request with response_format: { type: "grammar", grammar: ... }
  // Step 4: Execute constrained inference
  const result = await generateStructured(engine, {
    mode: "ebnf_grammar",
    grammar: JSON_GRAMMAR,
    messages: [
      {
        role: "user",
        content: "Introduce yourself in JSON format.",
      },
    ],
    maxTokens: 256,
  });

  // Step 5: Parse the output (guaranteed valid per the grammar)
  const content = result.choices[0].message.content!;

  try {
    const parsed = JSON.parse(content);
    setLabel("output-json", JSON.stringify(parsed, null, 2));
  } catch {
    // The grammar guarantees valid JSON, but display raw output as fallback
    setLabel("output-json", content);
  }

  if (result.usage) {
    setLabel("stats-json", formatUsageStats(result.usage));
  }
}

/**
 * Demonstrates streaming with EBNF grammar constraints.
 *
 * Streaming works with all constraint modes — tokens arrive incrementally
 * while still being guaranteed to produce valid output.
 */
async function streamingGrammarExample(
  engine: Awaited<ReturnType<typeof createEngine>>,
): Promise<void> {
  setLabel("status", "Running streaming EBNF grammar example...");
  setLabel("output-streaming", "");

  // Streaming with grammar constraints
  const stream = await generateStructuredStream(engine, {
    mode: "ebnf_grammar",
    grammar: JSON_GRAMMAR,
    messages: [
      {
        role: "user",
        content:
          "Generate a JSON object with fields: language, paradigm, and year_created for Python.",
      },
    ],
    maxTokens: 256,
  });

  // Consume the stream, displaying tokens as they arrive
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content ?? "";
    appendToLabel("output-streaming", delta);
  }
}

async function main(): Promise<void> {
  setLabel("status", "Loading model...");

  // Step 2: Create the engine
  const engine = await createEngine({
    modelId: DEFAULT_MODEL_ID,
    onProgress: (report) => setLabel("status", report.text),
  });

  await jsonGrammarExample(engine);
  await streamingGrammarExample(engine);

  setLabel("status", "All examples complete!");
}

main().catch((err) => {
  setLabel("status", `Error: ${err.message}`);
  console.error(err);
});
