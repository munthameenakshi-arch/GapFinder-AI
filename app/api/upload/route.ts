import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { chunkText } from "@/lib/chunking";
import { generateEmbedding } from "@/lib/embeddings";
import { PDFParse } from "pdf-parse";



export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please upload a PDF file." },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "PDF size must be below 10 MB." },
        { status: 400 }
      );
    }

    // Extract text using pdf-parse v2
    const buffer = Buffer.from(await file.arrayBuffer());

    const parser = new PDFParse({ data: buffer });

    let parsedPdf;

    try {
      parsedPdf = await parser.getText();
    } finally {
      await parser.destroy();
    }

    const extractedText = parsedPdf.text;

    if (!extractedText.trim()) {
      return NextResponse.json(
        { error: "No readable text found in this PDF." },
        { status: 400 }
      );
    }

    // Split extracted text into chunks
    const chunks = chunkText(extractedText);

    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "Could not create text chunks from this PDF." },
        { status: 400 }
      );
    }

    // Generate embeddings
    const documents = [];

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(chunks[i]);

      documents.push({
        content: chunks[i],
        embedding,
        metadata: {
          filename: file.name,
          chunk_index: i,
        },
      });
    }

    // Save embeddings to Supabase
    const { data, error } = await supabase
      .from("documents")
      .insert(documents)
      .select("id");

    if (error) {
      console.error("Supabase error:", error);

      return NextResponse.json(
        { error: "Failed to save document embeddings." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "PDF processed successfully!",
      filename: file.name,
      pages: parsedPdf.total,
      chunks: chunks.length,
      saved: data?.length ?? 0,
    });

  } catch (error) {
    console.error("PDF upload error:", error);

    const errorMessage =
      error instanceof Error ? error.message : String(error);

    return NextResponse.json(
      {
        error: "PDF processing failed",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}