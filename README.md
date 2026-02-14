# WebLLM Structured Output Generation

> Generate schema-conforming output from LLMs running entirely in the browser using JSON mode, JSON schema, or EBNF grammar constraints.

## Overview

### What is this?

A workflow for generating structured, guaranteed-valid output from large language models running in the browser via [WebLLM](https://github.com/mlc-ai/web-llm). Instead of hoping the model produces valid JSON and retrying when it doesn't, this workflow enforces output structure at the token level during decoding — the model physically cannot produce invalid output.

### Why use this?

When you need an LLM to produce machine-readable output (JSON, structured data, specific formats), standard prompting gives no guarantees. The model might produce invalid JSON, miss required fields, or use wrong types. This forces you into retry loops and fragile parsing. Grammar-constrained decoding eliminates this problem: every token is masked against the grammar before sampling, so the output is structurally valid by construction.

### When to use this?

Use this workflow when:
- You need to parse LLM output programmatically (JSON for APIs, forms, data extraction)
- Your application requires specific fields with specific types
- You want to run inference in the browser without a backend
- You need deterministic output structure without retry logic

**Example use cases:**
- Extracting structured data from unstructured text (names, dates, entities)
- Building form-filling assistants that output valid JSON
- Generating API-compatible responses from natural language
- Creating browser-based tools that need reliable LLM output

---

## Quick Start

### Prerequisites

- **Browser**: Chrome 113+ or Edge 113+ with WebGPU support
- **Node.js**: 18+ (for the dev server)
- **GPU**: A GPU with WebGPU support (most modern discrete and integrated GPUs)

### Installation

```bash
git clone https://github.com/leeroopedia/workflow-mlc-ai-web-llm-structured-output-generation.git
cd workflow-mlc-ai-web-llm-structured-output-generation
npm install
```

### Run the examples

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in a WebGPU-capable browser. The first run downloads the model (~1.8 GB), which is cached in the browser for subsequent loads.

### Minimal code example

```typescript
import * as webllm from "@mlc-ai/web-llm";

// 1. Create engine
const engine = await webllm.CreateMLCEngine(
  "Llama-3.2-3B-Instruct-q4f16_1-MLC",
);

// 2. Define a JSON schema
const schema = JSON.stringify({
  type: "object",
  properties: {
    name: { type: "string" },
    age: { type: "integer" },
  },
  required: ["name", "age"],
});

// 3. Generate with schema constraint
const result = await engine.chat.completions.create({
  messages: [{ role: "user", content: "Generate a person profile in JSON." }],
  response_format: { type: "json_object", schema },
});

// 4. Parse — guaranteed valid
const profile = JSON.parse(result.choices[0].message.content);
console.log(profile); // { name: "Alice", age: 28 }
```

---

## Project Structure

```
workflow-mlc-ai-web-llm-structured-output-generation/
├── README.md
├── package.json
├── tsconfig.json
├── vite.config.ts               # Vite dev server + build config
├── index.html                   # Landing page with example links
├── config/
│   └── models.json              # Recommended models for structured output
├── src/
│   ├── index.ts                 # Public API re-exports
│   ├── schemas/
│   │   ├── json-schema-builder.ts   # JSON Schema construction helpers
│   │   └── ebnf-grammars.ts         # Pre-built EBNF grammar strings
│   ├── engine/
│   │   └── create-engine.ts         # Engine initialization wrapper
│   ├── inference/
│   │   └── structured-completion.ts # Structured output generation API
│   └── utils/
│       └── ui.ts                    # Browser UI helper functions
└── examples/
    ├── json-mode.html           # JSON mode example page
    ├── json-mode.ts             # JSON mode implementation
    ├── json-schema.html         # JSON schema example page
    ├── json-schema.ts           # JSON schema implementation
    ├── ebnf-grammar.html        # EBNF grammar example page
    └── ebnf-grammar.ts          # EBNF grammar implementation
```

**Why this structure?** This is a browser-based inference workflow, so it follows web application conventions (HTML entry points, Vite bundler, TypeScript source). The `src/` directory separates concerns: `schemas/` for output constraint definitions, `engine/` for model initialization, `inference/` for the generation API, and `utils/` for shared helpers. The `examples/` directory contains standalone, runnable demonstrations of each constraint mode.

---

## Configuration

### Choosing a model

All models in WebLLM's registry support grammar-constrained decoding. See `config/models.json` for recommended models.

| Model | Size | Notes |
|-------|------|-------|
| `Llama-3.2-3B-Instruct-q4f16_1-MLC` | ~1.8 GB | Default. Good balance of quality and speed |
| `Llama-3.2-1B-Instruct-q4f32_1-MLC` | ~1.0 GB | Fastest, smallest download |
| `Phi-3.5-mini-instruct-q4f16_1-MLC` | ~2.3 GB | Strong reasoning |
| `Qwen2.5-1.5B-Instruct-q4f16_1-MLC` | ~1.1 GB | Multilingual support |

### Constraint modes

| Mode | `response_format` | Use when |
|------|-------------------|----------|
| JSON mode | `{ type: "json_object" }` | You want any valid JSON |
| JSON schema | `{ type: "json_object", schema: "..." }` | You need specific fields and types |
| EBNF grammar | `{ type: "grammar", grammar: "..." }` | You need non-JSON structured output |

---

## Detailed Usage

### Step-by-step guide

#### Step 1: Define the output schema

Choose one of three constraint modes:

**JSON Mode** — any valid JSON:
```typescript
const responseFormat = { type: "json_object" };
```

**JSON Schema** — specific structure:
```typescript
const schema = JSON.stringify({
  type: "object",
  properties: {
    name: { type: "string" },
    score: { type: "number" },
    tags: { type: "array", items: { type: "string" } },
  },
  required: ["name", "score", "tags"],
});
const responseFormat = { type: "json_object", schema };
```

**EBNF Grammar** — arbitrary format:
```typescript
const grammar = `
root ::= basic_object
basic_object ::= "{" ws basic_string ws ":" ws basic_string ws "}"
basic_string ::= "\\"" [a-zA-Z ]+ "\\""
ws ::= [ \\t]*
`;
const responseFormat = { type: "grammar", grammar };
```

#### Step 2: Create the engine

```typescript
import * as webllm from "@mlc-ai/web-llm";

const engine = await webllm.CreateMLCEngine(
  "Llama-3.2-3B-Instruct-q4f16_1-MLC",
  {
    initProgressCallback: (report) => console.log(report.text),
    logLevel: "INFO",
  },
);
```

#### Step 3: Configure the request

```typescript
const request = {
  messages: [
    { role: "user", content: "Extract the person's name and age from: 'Alice is 28 years old.'" },
  ],
  response_format: responseFormat,
  max_tokens: 128,
  temperature: 1.0,
};
```

#### Step 4: Execute inference

```typescript
// Non-streaming
const result = await engine.chat.completions.create(request);
const output = result.choices[0].message.content;

// Streaming
const stream = await engine.chat.completions.create({ ...request, stream: true });
for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content ?? "");
}
```

#### Step 5: Parse the output

```typescript
// JSON output is guaranteed to be valid
const parsed = JSON.parse(output);
console.log(parsed.name);  // "Alice"
console.log(parsed.age);   // 28
```

### How grammar-constrained decoding works

During each decode step, the xgrammar library:
1. Compiles the schema/grammar into a `GrammarMatcher` (cached for reuse)
2. Computes a bitmask of valid next tokens given the current grammar state
3. Applies the bitmask to logits on the GPU, zeroing out invalid tokens
4. Samples from the masked distribution
5. Advances the grammar state with the accepted token

This guarantees structural validity without post-processing or retries.

---

## Development

### Available scripts

```bash
npm run dev        # Start Vite dev server with hot reload
npm run build      # Type-check and build for production
npm run preview    # Preview the production build
npm run typecheck  # Run TypeScript type checking only
```

### Browser requirements

WebGPU is required. Check support at [webgpureport.org](https://webgpureport.org/). The Vite dev server is configured with the COOP/COEP headers needed for `SharedArrayBuffer`, which some models require.

---

## References

- [WebLLM GitHub Repository](https://github.com/mlc-ai/web-llm) — Source library
- [WebLLM Documentation](https://webllm.mlc.ai) — Official docs
- [xgrammar](https://github.com/aspect-build/xgrammar) — Grammar-constrained decoding engine
- [JSON Schema Specification](https://json-schema.org/) — JSON Schema standard
- [WebGPU API](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) — Browser GPU API

---

## License

Apache-2.0 — see [LICENSE](LICENSE) for details.
