import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export async function POST() {
  try {
    // Retrieve uploaded study materials
    const { data: documents, error } = await supabase
      .from("documents")
      .select("content, metadata")
      .limit(20);

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json(
        { error: "Failed to retrieve study materials." },
        { status: 500 }
      );
    }

    if (!documents || documents.length === 0) {
      return NextResponse.json(
        { error: "Please upload a PDF before starting an assessment." },
        { status: 400 }
      );
    }

    const studyMaterial = documents
      .map((doc) => doc.content)
      .join("\n\n");

    // Generate questions using Gemini
    const result = await generateText({
      model: google("gemini-3.5-flash-lite"),
      prompt: `
You are an AI assessment generator.

Generate exactly 5 multiple-choice questions
based ONLY on the following study material.

Each question must contain:
- A topic name
- One question
- Four options (A, B, C, D)
- One correct answer
- A short explanation

Return ONLY valid JSON in this exact format:

{
  "questions": [
    {
      "topic": "Topic name",
      "question": "Question text",
      "options": {
        "A": "Option 1",
        "B": "Option 2",
        "C": "Option 3",
        "D": "Option 4"
      },
      "correctAnswer": "A",
      "explanation": "Explanation"
    }
  ]
}

Generate exactly 5 questions inside the questions array.

Study Material:
${studyMaterial.slice(0, 15000)}
`,
    });

    // Clean Gemini response
    const cleanedText = result.text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleanedText);

    if (
      !Array.isArray(parsed.questions) ||
      parsed.questions.length !== 5
    ) {
      throw new Error("Gemini did not generate exactly 5 questions.");
    }

    // Validate questions
    for (const q of parsed.questions) {
      if (
        !q.topic ||
        !q.question ||
        !q.options?.A ||
        !q.options?.B ||
        !q.options?.C ||
        !q.options?.D ||
        !["A", "B", "C", "D"].includes(q.correctAnswer) ||
        !q.explanation
      ) {
        throw new Error("Gemini generated an invalid question format.");
      }
    }

    return NextResponse.json({
      success: true,
      questions: parsed.questions,
    });

  } catch (error) {
    console.error("Assessment API error:", error);

    return NextResponse.json(
      {
        error: "Failed to generate assessment.",
        details:
          error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}