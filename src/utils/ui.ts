/**
 * UI helper utilities for the browser-based examples.
 */

/**
 * Sets the text content of a DOM element by its ID.
 *
 * @param id - The DOM element ID
 * @param text - The text to display
 */
export function setLabel(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el) {
    el.innerText = text;
  }
}

/**
 * Appends text to a DOM element's existing content.
 *
 * @param id - The DOM element ID
 * @param text - The text to append
 */
export function appendToLabel(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el) {
    el.innerText += text;
  }
}

/**
 * Formats a parsed JSON value for display with indentation.
 *
 * @param value - The value to format
 * @returns A pretty-printed JSON string
 */
export function formatJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

/**
 * Formats usage statistics from a chat completion response.
 *
 * @param usage - The usage object from a completion response
 * @returns A human-readable string describing token usage and performance
 */
export function formatUsageStats(usage: {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  extra?: {
    prefill_tokens_per_s?: number;
    decode_tokens_per_s?: number;
  };
}): string {
  const lines: string[] = [];

  if (usage.prompt_tokens !== undefined) {
    lines.push(`Prompt tokens: ${usage.prompt_tokens}`);
  }
  if (usage.completion_tokens !== undefined) {
    lines.push(`Completion tokens: ${usage.completion_tokens}`);
  }
  if (usage.total_tokens !== undefined) {
    lines.push(`Total tokens: ${usage.total_tokens}`);
  }
  if (usage.extra?.prefill_tokens_per_s !== undefined) {
    lines.push(
      `Prefill speed: ${usage.extra.prefill_tokens_per_s.toFixed(1)} tok/s`,
    );
  }
  if (usage.extra?.decode_tokens_per_s !== undefined) {
    lines.push(
      `Decode speed: ${usage.extra.decode_tokens_per_s.toFixed(1)} tok/s`,
    );
  }

  return lines.join("\n");
}
