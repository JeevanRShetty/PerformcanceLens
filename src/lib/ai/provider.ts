import "server-only";
import { env } from "@/lib/env";
import { GeminiProvider } from "./gemini";
import type { RecommendationInput } from "./prompt";
import type { RecommendationItem } from "./schema";

/**
 * Every AI backend (Gemini today, Anthropic/OpenAI/Groq tomorrow) implements
 * this single method. Routes and UI code depend only on this interface, so
 * adding a provider is a new class + a case below -- never a route/UI change.
 */
export interface AIProvider {
  generateRecommendations(
    input: RecommendationInput,
  ): Promise<RecommendationItem[]>;
}

export function getAIProvider(): AIProvider {
  switch (env.AI_PROVIDER) {
    case "gemini":
      return new GeminiProvider();
    default:
      throw new Error(`Unknown AI_PROVIDER: ${env.AI_PROVIDER}`);
  }
}
