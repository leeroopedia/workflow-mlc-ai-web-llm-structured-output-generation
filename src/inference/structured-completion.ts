/**
 * Structured output inference using WebLLM's grammar-constrained decoding.
 *
 * Provides a high-level API for generating structured output in three modes:
 * - JSON mode: any valid JSON
 * - JSON schema: JSON conforming to a specific schema
 * - EBNF grammar: output matching an arbitrary context-free grammar
 */

import type * as webllm from "@mlc-ai/web-llm";

// Re-export the types callers need
export type { ChatCompletionMessageParam } from "@mlc-ai/web-llm";

/** The three supported constraint modes for structured output. */
export type ConstraintMode = "json_mode" | "json_schema" | "ebnf_grammar";

/** Configuration for a structured output completion request. */
export interface StructuredCompletionConfig {
  /** Conversation messages (system, user, assistant turns). */
  messages: webllm.ChatCompletionMessageParam[];
  /** Maximum tokens to generate. Defaults to 256. */
  maxTokens?: number;
  /** Sampling temperature (0-2). Lower = more deterministic. Defaults to 1.0. */
  temperature?: number;
  /** Top-p nucleus sampling threshold (0-1). Defaults to 1.0. */
  topP?: number;
  /** Whether to stream the response token by token. Defaults to false. */
  stream?: boolean;
}

/** Configuration for JSON mode (any valid JSON output). */
export interface JsonModeConfig extends StructuredCompletionConfig {
  mode: "json_mode";
}

/** Configuration for JSON schema mode (output conforming to a schema). */
export interface JsonSchemaConfig extends StructuredCompletionConfig {
  mode: "json_schema";
  /** JSON Schema string defining the required output structure. */
  schema: string;
}

/** Configuration for EBNF grammar mode (output matching a grammar). */
export interface EbnfGrammarConfig extends StructuredCompletionConfig {
  mode: "ebnf_grammar";
  /** EBNF grammar string defining the output language. */
  grammar: string;
}

/** Union of all structured completion config types. */
export type AnyStructuredConfig =
  | JsonModeConfig
  | JsonSchemaConfig
  | EbnfGrammarConfig;

/**
 * Builds the WebLLM `response_format` object from a structured config.
 *
 * @param config - The structured completion configuration
 * @returns A ResponseFormat object for the WebLLM request
 */
function buildResponseFormat(
  config: AnyStructuredConfig,
): webllm.ResponseFormat {
  switch (config.mode) {
    case "json_mode":
      return { type: "json_object" };
    case "json_schema":
      return { type: "json_object", schema: config.schema };
    case "ebnf_grammar":
      return { type: "grammar", grammar: config.grammar };
  }
}

/**
 * Executes a non-streaming structured output completion.
 *
 * The output is guaranteed to conform to the specified constraint (JSON schema,
 * JSON mode, or EBNF grammar) thanks to token-level grammar masking during decoding.
 *
 * @param engine - An initialized WebLLM engine
 * @param config - Structured completion configuration
 * @returns The chat completion response with structured output
 *
 * @example
 * ```ts
 * const result = await generateStructured(engine, {
 *   mode: "json_schema",
 *   schema: '{"type":"object","properties":{"name":{"type":"string"}},"required":["name"]}',
 *   messages: [{ role: "user", content: "Generate a person's name in JSON." }],
 * });
 * const parsed = JSON.parse(result.choices[0].message.content!);
 * ```
 */
export async function generateStructured(
  engine: webllm.MLCEngineInterface,
  config: AnyStructuredConfig,
): Promise<webllm.ChatCompletion> {
  const request: webllm.ChatCompletionRequestNonStreaming = {
    stream: false,
    messages: config.messages,
    max_tokens: config.maxTokens ?? 256,
    temperature: config.temperature,
    top_p: config.topP,
    response_format: buildResponseFormat(config),
  };

  const response = await engine.chat.completions.create(request);
  return response as webllm.ChatCompletion;
}

/**
 * Executes a streaming structured output completion.
 *
 * Returns an async iterable of chunks. Each chunk's `choices[0].delta.content`
 * contains the next piece of generated text. The final output is guaranteed
 * to conform to the specified constraint.
 *
 * @param engine - An initialized WebLLM engine
 * @param config - Structured completion configuration
 * @returns An async iterable of chat completion chunks
 *
 * @example
 * ```ts
 * const stream = await generateStructuredStream(engine, {
 *   mode: "json_mode",
 *   messages: [{ role: "user", content: "Write JSON introducing yourself." }],
 * });
 * for await (const chunk of stream) {
 *   process.stdout.write(chunk.choices[0]?.delta?.content ?? "");
 * }
 * ```
 */
export async function generateStructuredStream(
  engine: webllm.MLCEngineInterface,
  config: AnyStructuredConfig,
): Promise<AsyncIterable<webllm.ChatCompletionChunk>> {
  const request: webllm.ChatCompletionRequestStreaming = {
    stream: true,
    messages: config.messages,
    max_tokens: config.maxTokens ?? 256,
    temperature: config.temperature,
    top_p: config.topP,
    response_format: buildResponseFormat(config),
  };

  const response = await engine.chat.completions.create(request);
  return response as AsyncIterable<webllm.ChatCompletionChunk>;
}
