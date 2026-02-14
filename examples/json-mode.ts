/**
 * Example: JSON Mode — generate any valid JSON without a schema.
 *
 * This is the simplest form of structured output. The model is constrained to
 * produce valid JSON, but the shape of the JSON is not prescribed.
 *
 * Usage: Open examples/json-mode.html in a WebGPU-capable browser.
 */

import { createEngine, DEFAULT_MODEL_ID } from "../src/engine/create-engine";
import { generateStructured } from "../src/inference/structured-completion";
import { setLabel, formatJson, formatUsageStats } from "../src/utils/ui";

async function main(): Promise<void> {
  setLabel("status", "Loading model...");

  const engine = await createEngine({
    modelId: DEFAULT_MODEL_ID,
    onProgress: (report) => setLabel("status", report.text),
  });

  setLabel("status", "Generating (JSON mode)...");

  // Step 1: No schema needed — just constrain to valid JSON
  // Step 2: Engine already created above
  // Step 3: Configure request with response_format: { type: "json_object" }
  const result = await generateStructured(engine, {
    mode: "json_mode",
    messages: [
      {
        role: "user",
        content: "Write a short JSON object introducing yourself as an AI assistant. Include your name, capabilities (as an array), and version number.",
      },
    ],
    maxTokens: 256,
  });

  // Step 4 & 5: Inference is complete; parse the guaranteed-valid JSON
  const content = result.choices[0].message.content!;
  const parsed = JSON.parse(content);

  setLabel("output", formatJson(parsed));
  setLabel("status", "Done!");

  if (result.usage) {
    setLabel("stats", formatUsageStats(result.usage));
  }
}

main().catch((err) => {
  setLabel("status", `Error: ${err.message}`);
  console.error(err);
});
