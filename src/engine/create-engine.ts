/**
 * Engine creation and initialization for WebLLM structured output generation.
 *
 * Wraps WebLLM's CreateMLCEngine with progress tracking and sensible defaults.
 */

import * as webllm from "@mlc-ai/web-llm";

/** Callback invoked during model loading to report progress. */
export type ProgressCallback = (report: webllm.InitProgressReport) => void;

/** Configuration for engine creation. */
export interface EngineConfig {
  /** Model ID from WebLLM's prebuilt model registry. */
  modelId: string;
  /** Optional callback for model download/initialization progress. */
  onProgress?: ProgressCallback;
  /** Log level for the engine. Defaults to "INFO". */
  logLevel?: "DEBUG" | "INFO" | "WARN" | "ERROR" | "SILENT";
}

/** Default models known to work well with grammar-constrained decoding. */
export const RECOMMENDED_MODELS = [
  "Llama-3.2-3B-Instruct-q4f16_1-MLC",
  "Llama-3.2-1B-Instruct-q4f32_1-MLC",
  "Phi-3.5-mini-instruct-q4f16_1-MLC",
  "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",
] as const;

/** The default model used when none is specified. */
export const DEFAULT_MODEL_ID = RECOMMENDED_MODELS[0];

/**
 * Creates and initializes a WebLLM engine ready for structured output generation.
 *
 * Downloads the model (cached in the browser after first load), initializes the
 * WebGPU pipeline, and returns an engine instance that supports grammar-constrained
 * decoding via the `response_format` field.
 *
 * @param config - Engine configuration including model selection and progress callback
 * @returns An initialized MLCEngine instance
 *
 * @example
 * ```ts
 * const engine = await createEngine({
 *   modelId: "Llama-3.2-3B-Instruct-q4f16_1-MLC",
 *   onProgress: (report) => console.log(report.text),
 * });
 * ```
 */
export async function createEngine(
  config: EngineConfig,
): Promise<webllm.MLCEngineInterface> {
  const { modelId, onProgress, logLevel = "INFO" } = config;

  const engine = await webllm.CreateMLCEngine(modelId, {
    initProgressCallback: onProgress,
    logLevel,
  });

  return engine;
}
