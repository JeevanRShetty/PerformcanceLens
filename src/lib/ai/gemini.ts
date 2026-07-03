import "server-only";
import { GoogleGenAI, Type } from "@google/genai";
import { env } from "@/lib/env";
import {
  buildRecommendationPrompt,
  SYSTEM_INSTRUCTION,
  type RecommendationInput,
} from "./prompt";
import { recommendationListSchema, type RecommendationItem } from "./schema";
import type { AIProvider } from "./provider";

// Google's rolling alias for its current recommended flash model, rather
// than a dated snapshot (e.g. "gemini-2.0-flash") -- dated snapshots get
// their free-tier quota reduced to zero once superseded, so pinning one
// would silently break this feature every time Google ships a new model.
const MODEL = "gemini-flash-latest";

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        enum: ["performance", "seo", "accessibility", "best-practices"],
      },
      title: { type: Type.STRING },
      cause: { type: Type.STRING },
      fix: { type: Type.STRING },
      estimatedImpact: { type: Type.STRING },
      priority: { type: Type.STRING, enum: ["low", "medium", "high"] },
      exampleCode: { type: Type.STRING },
    },
    required: [
      "category",
      "title",
      "cause",
      "fix",
      "estimatedImpact",
      "priority",
    ],
  },
};

export class GeminiProvider implements AIProvider {
  private readonly client: GoogleGenAI;

  constructor() {
    this.client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }

  async generateRecommendations(
    input: RecommendationInput,
  ): Promise<RecommendationItem[]> {
    const response = await this.client.models.generateContent({
      model: MODEL,
      contents: buildRecommendationPrompt(input),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0.3,
        maxOutputTokens: 8192,
        // This model "thinks" by default, which otherwise eats into
        // maxOutputTokens and can truncate the actual JSON answer -- not
        // needed for a bounded structured-extraction task like this one.
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    const text = response.text;

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    // Gemini is constrained to JSON via responseSchema, but the model is
    // still an untrusted input source -- re-validate before persisting.
    const parsed = recommendationListSchema.safeParse(JSON.parse(text));

    if (!parsed.success) {
      throw new Error(
        `Gemini response did not match the expected schema: ${parsed.error.message}`,
      );
    }

    return parsed.data;
  }
}
