import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { generateEmbedding } from "@/lib/embeddings";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json();

    if (!question || typeof question !== "string" || !question.trim()) {
      return NextResponse.json(
        { error: "Please enter a valid question." },
        { status: 400 }
      );
    }

    // Step 1: Generate question embedding
    const queryEmbedding = await generateEmbedding(question);

    // Step 2: Search relevant documents
    const { data: documents, error } = await supabase.rpc(
      "match_documents",
      {
        query_embedding: queryEmbedding,
        match_threshold: 0.3,
        match_count: 5,
      }
    );

    if (error) {
      console.error("Vector search error:", error);
      return NextResponse.json(
        { error: "Failed to search study materials." },
        { status: 500 }
      );
    }

    if (!documents || documents.length === 0) {
      return NextResponse.json({
        answer:
          "I couldn't find relevant information in your uploaded study materials. Please upload suitable study material or try another question.",
        sources: [],
      });
    }

    // Step 3: Prepare retrieved context
    const context = documents
      .map(
        (doc: { content: string; metadata: { filename?: string } }) =>
          `Source: ${doc.metadata?.filename ?? "Study Material"}\n${doc.content}`
      )
      .join("\n\n");

    // Step 4: Generate answer using Gemini
    const result = await generateText({
      model: google("gemini-3.5-flash-lite"),
      system: `You are GapFinder AI, an intelligent study assistant.

Answer student questions using ONLY the provided study material.

Instructions:
- Explain concepts in simple and understandable language.
- Organize answers with headings and bullet points when useful.
- If the answer is not available in the provided material, clearly say so.
- Do not invent information.
- Help students understand concepts rather than just memorizing them.

Study Material:
${context}`,
      prompt: question,
    });

    // Step 5: Return answer
    return NextResponse.json({
      success: true,
      answer: result.text,
      sources: documents.map(
        (doc: { metadata: { filename?: string } }) =>
          doc.metadata?.filename ?? "Study Material"
      ),
    });

 } catch (error) {
  console.error("Chat API error:", error);

  const errorMessage =
    error instanceof Error ? error.message : String(error);

  return NextResponse.json(
    {
      error: "Something went wrong while generating your answer.",
      details: errorMessage,
    },
    { status: 500 }
  );
}
}
