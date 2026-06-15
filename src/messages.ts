/**
 * Build Messages-API-shaped turns from typed prompts.
 *
 * A small convenience over `Prompt`: render a user prompt and bundle it with an
 * optional system prompt into the structure the Anthropic Messages API expects.
 */
import type { Prompt, RenderArgs } from "./template.ts";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface MessagesPayload {
  system?: string;
  messages: Message[];
}

export function userMessage<S extends string>(
  template: Prompt<S>,
  vars: RenderArgs<S>,
): Message {
  return { role: "user", content: template.render(vars) };
}

export function buildMessages<S extends string>(
  template: Prompt<S>,
  vars: RenderArgs<S>,
  system?: string,
): MessagesPayload {
  return {
    ...(system ? { system } : {}),
    messages: [userMessage(template, vars)],
  };
}
