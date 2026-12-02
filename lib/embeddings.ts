import { google } from "@ai-sdk/google";
import { embed } from "ai";

export async function generateEmbedding(text: string) {
  const result = await embed({
    model: google.embedding("gemini-embedding-001"),
    value: text,
    providerOptions: {
      google: {
        outputDimensionality: 768,
        taskType: "RETRIEVAL_DOCUMENT",
      },
    },
  });

  return result.embedding;
}
