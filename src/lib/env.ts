import "server-only";
import { z } from "zod";

const envSchema = z.object({
  PAGESPEED_API_KEY: z.string().min(1, "PAGESPEED_API_KEY is required"),
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
  AI_PROVIDER: z.enum(["gemini"]).default("gemini"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(
      `Invalid environment configuration. Check your .env file against .env.example:\n${issues}`,
    );
  }

  return parsed.data;
}

export const env = loadEnv();
