# GapFinder AI – AI-Powered Learning Assistant

## Live Demo
https://gap-finder-ai-iota.vercel.app/

## GitHub Repository
https://github.com/munthameenakshi-arch/GapFinder-AI

## 1. Problem Understanding

Students often struggle to identify which topics they understand and where they have knowledge gaps. GapFinder AI helps students learn from their own study materials, test their understanding, and identify topics that need improvement.

## 2. Key Features

- **PDF Upload:** Upload study materials in PDF format.
- **AI Tutor:** Ask questions and receive answers grounded in uploaded documents.
- **RAG-Based Retrieval:** Retrieves relevant document content before generating answers.
- **AI Assessment:** Generates five multiple-choice questions from study material.
- **Knowledge Gap Analysis:** Identifies strong and weak topics based on assessment performance.
- **Dashboard:** Displays document and assessment information.

## 3. Technology Stack

- Frontend: Next.js, React, Tailwind CSS
- Backend: Next.js API Routes
- AI Integration: Vercel AI SDK
- Language Model: Google Gemini
- Embeddings: Gemini Embedding Model
- Vector Database: Supabase
- PDF Processing: UnPDF
- Deployment: Vercel

## 4. RAG Pipeline

1. **Ingestion:** Students upload PDF study materials.
2. **Text Extraction:** UnPDF extracts readable text from PDFs.
3. **Chunking:** Extracted text is divided into smaller chunks.
4. **Embedding Generation:** Gemini generates vector embeddings for each chunk.
5. **Storage:** Text chunks and embeddings are stored in Supabase.
6. **Retrieval:** Relevant chunks are retrieved based on the user's question.
7. **Generation:** Gemini generates an answer using the retrieved context.

RAG helps keep answers connected to the student's uploaded study material rather than relying only on general model knowledge.

## 5. AI Assessment Workflow

- The system uses uploaded document content to generate five MCQs.
- Students select answers and submit the assessment.
- The system calculates the score and displays explanations.
- Topic-level performance is used to identify strengths and knowledge gaps.

## 6. Architecture

Student → Next.js Frontend → Next.js API Routes

PDF Upload → UnPDF → Text Chunking → Gemini Embeddings → Supabase

User Question → Embedding → Similarity Retrieval → Relevant Context → Gemini → AI Tutor Response

Uploaded Content → Gemini → MCQs → Student Answers → Score → Knowledge Gap Analysis

## 7. Trade-offs and Limitations

- Scanned PDFs and image-only documents may require OCR.
- Answer quality depends on the relevance and quality of uploaded material.
- Very large documents may require additional processing optimization.
- Topic-level analysis depends on the generated assessment questions.
- Authentication and persistent individual student profiles can be added in future versions.

## 8. Future Improvements

- OCR support for scanned documents.
- Personalized learning recommendations.
- Persistent assessment history.
- Student progress tracking.
- Support for additional document formats.

## 9. Local Setup

Clone the repository:

```bash
git clone https://github.com/munthameenakshi-arch/GapFinder-AI.git
cd GapFinder-AI
npm install
```

Create a `.env.local` file and configure these environment variables:

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Configure the required Supabase database table and vector search functionality.

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000.

## 10. Conclusion

GapFinder AI combines Retrieval-Augmented Generation and AI-powered assessments to help students understand study materials, evaluate their knowledge, and identify areas that need improvement.