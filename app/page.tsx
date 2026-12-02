"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

type UploadedFile = {
  name: string;
  pages: number;
  chunks: number;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
};
type AssessmentQuestion = {
  topic: string;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: string;
  explanation: string;
};

export default function Home() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
const [assessmentQuestions, setAssessmentQuestions] =
  useState<AssessmentQuestion[]>([]);
const [assessmentAnswers, setAssessmentAnswers] =
  useState<Record<number, string>>({});
const [assessmentLoading, setAssessmentLoading] = useState(false);
const [assessmentSubmitted, setAssessmentSubmitted] = useState(false);
const [assessmentCount, setAssessmentCount] = useState(0);
async function generateAssessment() {
  setAssessmentLoading(true);
  setAssessmentQuestions([]);
  setAssessmentAnswers({});
  setAssessmentSubmitted(false);

  try {
    const response = await fetch("/api/assessment", {
      method: "POST",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Assessment generation failed.");
    }

    setAssessmentQuestions(data.questions);
  } catch (error) {
    alert(
      error instanceof Error ? error.message : "Something went wrong."
    );
  } finally {
    setAssessmentLoading(false);
  }
}

  const menu = [
    { name: "Dashboard", icon: "▦" },
    { name: "Study Materials", icon: "▤" },
    { name: "AI Assessment", icon: "✓" },
    { name: "Knowledge Gaps", icon: "◎" },
    { name: "AI Tutor", icon: "✧" },
  ];

  async function handleUpload() {
    if (!selectedFile) {
      setUploadMessage("Please select a PDF first.");
      return;
    }

    setUploading(true);
    setUploadMessage("Uploading and processing your PDF...");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const responseText = await response.text();

let result;

try {
  result = JSON.parse(responseText);
} catch {
  throw new Error(
    `Upload server returned invalid response. HTTP ${response.status}`
  );
}

if (!response.ok) {
  throw new Error(result.details || result.error || "Upload failed.");
}

      if (!response.ok) {
        throw new Error(result.error || "Upload failed.");
      }

      setFiles((previous) => [
        ...previous,
        {
          name: result.filename,
          pages: result.pages,
          chunks: result.chunks,
        },
      ]);

      setUploadMessage(
        `Successfully processed ${result.filename}! ${result.saved} chunks saved.`
      );

      setSelectedFile(null);
    } catch (error) {
      setUploadMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleChat(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!question.trim() || chatLoading) return;

    if (files.length === 0) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "Please upload your study materials first so I can answer questions based on your documents.",
        },
      ]);
      return;
    }

    const userQuestion = question.trim();

    setMessages((previous) => [
      ...previous,
      { role: "user", content: userQuestion },
    ]);

    setQuestion("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: userQuestion }),
      });

      const responseText = await response.text();

let result;

try {
  result = JSON.parse(responseText);
} catch {
  throw new Error(
    `Chat server returned invalid response. HTTP ${response.status}`
  );
}

if (!response.ok) {
  throw new Error(result.details || result.error || "Chat failed.");
}

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: error instanceof Error
            ? error.message
            : "Something went wrong.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-gray-800 flex">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-gray-200 p-6 hidden md:block">

        <h1 className="text-2xl font-bold text-indigo-600 mb-2">
          ✦ GapFinder AI
        </h1>

        <p className="text-xs text-gray-400 mb-10">
          YOUR PERSONAL AI LEARNING ASSISTANT
        </p>

        <p className="text-xs font-semibold text-gray-400 mb-4">
          MENU
        </p>

        <nav className="space-y-2">
          {menu.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl text-sm font-medium transition ${
                activeTab === item.name
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                  : "text-gray-600 hover:bg-indigo-50"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-20 bg-indigo-50 rounded-2xl p-4">
          <div className="text-2xl mb-2">💡</div>
          <h3 className="font-semibold text-sm">Keep Learning!</h3>
          <p className="text-xs text-gray-500 mt-2">
            Every mistake is an opportunity to improve your knowledge.
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-5 md:p-10 min-w-0">

        {/* HEADER */}
        <header className="flex justify-between items-center mb-10">
          <div>
            <p className="text-sm text-gray-400">Welcome back 👋</p>
            <h2 className="text-2xl font-bold mt-1">
              {activeTab === "Dashboard"
                ? "Your Learning Dashboard"
                : activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white border rounded-full px-4 py-2 text-sm">
              🎓 Student
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600">
              M
            </div>
          </div>
        </header>

        {/* MOBILE NAVIGATION */}
        <div className="flex gap-2 overflow-x-auto mb-8 md:hidden">
          {menu.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm ${
                activeTab === item.name
                  ? "bg-indigo-600 text-white"
                  : "bg-white border"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        {/* DASHBOARD */}
        {activeTab === "Dashboard" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

{[
  {
    title: "Documents Uploaded",
    value: files.length,
    icon: "▤",
  },
  {
    title: "Assessments Completed",
    value: assessmentCount,
    icon: "✓",
  },
  {
    title: "Total PDF Pages",
    value: files.reduce((sum, file) => sum + file.pages, 0),
    icon: "▧",
  },
  {
    title: "Latest Assessment Score",
    value: assessmentSubmitted
      ? `${Math.round(
          (assessmentQuestions.filter(
            (q, index) =>
              assessmentAnswers[index] === q.correctAnswer
          ).length / assessmentQuestions.length) * 100
        )}%`
      : "—",
    icon: "◎",
  },
].map((stat) => (
                <div
                  key={stat.title}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
                >
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-500">{stat.title}</p>
                    <span className="text-xl text-indigo-600">
                      {stat.icon}
                    </span>
                  </div>
                  <h3 className="text-3xl font-bold mt-4">
                    {stat.value}
                  </h3>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white mb-8">
              <p className="text-indigo-100 text-sm">
                YOUR PERSONAL LEARNING ASSISTANT
              </p>

              <h2 className="text-3xl font-bold mt-3">
                Learn Smarter with AI
              </h2>

              <p className="text-indigo-100 mt-3 max-w-xl">
                Upload your study materials, ask questions, understand
                difficult concepts and discover your knowledge gaps.
              </p>

              <button
                onClick={() => setActiveTab("Study Materials")}
                className="mt-6 bg-white text-indigo-700 px-6 py-3 rounded-xl font-semibold hover:bg-indigo-50"
              >
                Upload Study Materials →
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">

              <div className="bg-white p-7 rounded-2xl border">
                <div className="text-3xl mb-4">🤖</div>
                <h3 className="text-lg font-bold">AI Personal Tutor</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Ask questions and get answers from your own study materials.
                </p>
                <button
                  onClick={() => setActiveTab("AI Tutor")}
                  className="mt-5 text-indigo-600 font-semibold text-sm"
                >
                  Start Learning →
                </button>
              </div>

              <div className="bg-white p-7 rounded-2xl border">
                <div className="text-3xl mb-4">🎯</div>
                <h3 className="text-lg font-bold">Knowledge Gap Analysis</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Discover concepts that need more attention through assessments.
                </p>
                <button
                  onClick={() => setActiveTab("Knowledge Gaps")}
                  className="mt-5 text-indigo-600 font-semibold text-sm"
                >
                  Explore →
                </button>
              </div>

            </div>
          </>
        )}

        {/* STUDY MATERIALS */}
        {activeTab === "Study Materials" && (
          <div className="space-y-6">

            <div className="bg-white rounded-2xl border p-8">
              <h3 className="text-xl font-bold">
                Upload Study Materials
              </h3>

              <p className="text-gray-500 text-sm mt-2">
                Upload your PDF notes, textbooks or study materials.
                Gemini AI will process the content for intelligent learning.
              </p>

              <div className="mt-8 border-2 border-dashed border-indigo-200 rounded-2xl p-10 text-center bg-indigo-50/40">

                <div className="text-5xl mb-4">📚</div>

                <h4 className="font-semibold text-lg">
                  Choose your PDF document
                </h4>

                <p className="text-sm text-gray-400 mt-2">
                  PDF files only · Maximum size 10 MB
                </p>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(event) =>
                    setSelectedFile(event.target.files?.[0] || null)
                  }
                  className="block w-full max-w-sm mx-auto mt-6 text-sm"
                />

                {selectedFile && (
                  <p className="text-sm text-indigo-700 mt-4 font-medium">
                    Selected: {selectedFile.name}
                  </p>
                )}

                <button
                  onClick={handleUpload}
                  disabled={uploading || !selectedFile}
                  className="mt-6 bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold disabled:opacity-50 hover:bg-indigo-700"
                >
                  {uploading ? "Processing PDF..." : "Upload & Process PDF"}
                </button>

                {uploadMessage && (
                  <p className="mt-5 text-sm font-medium text-indigo-700 break-words">
                    {uploadMessage}
                  </p>
                )}

              </div>
            </div>

            <div className="bg-white rounded-2xl border p-8">
              <h3 className="text-xl font-bold mb-5">
                Uploaded Documents
              </h3>

              {files.length === 0 ? (
                <p className="text-gray-400 text-sm">
                  No documents uploaded in this session yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {files.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex flex-wrap justify-between items-center gap-3 p-4 bg-indigo-50 rounded-xl"
                    >
                      <div>
                        <p className="font-semibold text-sm">
                          📄 {file.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {file.pages} pages · {file.chunks} text chunks
                        </p>
                      </div>

                      <span className="text-xs font-semibold text-green-600">
                        Processed
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* AI TUTOR */}
        {activeTab === "AI Tutor" && (
          <div className="bg-white rounded-2xl border p-6 md:p-8">

            <div className="flex items-center gap-4 border-b pb-5">
              <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-2xl">
                🤖
              </div>

              <div>
                <h3 className="text-xl font-bold">
                  GapFinder AI Tutor
                </h3>
                <p className="text-sm text-green-600">
                  AI-powered study assistant
                </p>
              </div>
            </div>

            <div className="h-[420px] overflow-y-auto py-6 space-y-5">

              {messages.length === 0 && (
                <div className="text-center mt-16">
                  <div className="text-5xl mb-4">✦</div>
                  <h3 className="font-bold text-lg">
                    Hello! I'm your AI Tutor.
                  </h3>
                  <p className="text-gray-400 text-sm mt-2">
                    Upload your study materials and ask me anything about them.
                  </p>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-4 ${
                      message.role === "user"
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap">
  <ReactMarkdown>
    {message.content
  .replace(/\\\*/g, "*")
  .replace(/&#x20;/g, " ")
  .replace(/`/g, "")}
  </ReactMarkdown>
</div>

                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-300">
                        <p className="text-xs font-semibold mb-1">
                          Sources:
                        </p>
                        <p className="text-xs break-words">
                          {[...new Set(message.sources)].join(", ")}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="bg-gray-100 rounded-xl p-4 text-sm text-gray-500 w-fit">
                  GapFinder AI is thinking...
                </div>
              )}

            </div>

            <form
              onSubmit={handleChat}
              className="flex gap-3 border-t pt-5"
            >
              <input
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask something about your study materials..."
                className="flex-1 min-w-0 border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-300"
              />

              <button
                type="submit"
                disabled={chatLoading || !question.trim()}
                className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                Send
              </button>
            </form>

          </div>
        )}

      {/* AI ASSESSMENT */}
{activeTab === "AI Assessment" && (
  <div className="bg-white rounded-2xl p-8 border">
    <h3 className="text-xl font-bold">
      AI Knowledge Assessment
    </h3>

    <p className="text-gray-500 mt-3">
      Test your understanding using questions generated from your study materials.
    </p>

    {assessmentQuestions.length === 0 && (
      <button
        onClick={generateAssessment}
        disabled={assessmentLoading}
        className="mt-6 bg-indigo-600 text-white px-6 py-3 rounded-xl disabled:opacity-50"
      >
        {assessmentLoading
          ? "Generating Questions..."
          : "Generate Assessment"}
      </button>
    )}

    {assessmentQuestions.length > 0 && (
      <div className="mt-8 space-y-6">
        {assessmentQuestions.map((q, index) => (
          <div key={index} className="border p-5 rounded-xl">
            <h4 className="font-semibold mb-4">
              {index + 1}. {q.question}
            </h4>

            {Object.entries(q.options).map(([key, value]) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 mb-2 border rounded-lg cursor-pointer hover:bg-indigo-50"
              >
                <input
                  type="radio"
                  name={`question-${index}`}
                  value={key}
                  checked={assessmentAnswers[index] === key}
                  disabled={assessmentSubmitted}
                  onChange={() =>
                    setAssessmentAnswers({
                      ...assessmentAnswers,
                      [index]: key,
                    })
                  }
                />
                <span>{key}. {value}</span>
              </label>
            ))}

            {assessmentSubmitted && (
              <div className="mt-3 bg-green-50 p-3 rounded-lg text-sm">
                <p>
                  Correct answer: {q.correctAnswer}
                </p>
                <p className="mt-1">{q.explanation}</p>
              </div>
            )}
          </div>
        ))}

        {!assessmentSubmitted ? (
          <button
           onClick={() => {
  setAssessmentSubmitted(true);
  setAssessmentCount((count) => count + 1);
}}
            disabled={Object.keys(assessmentAnswers).length !== assessmentQuestions.length}
            className="bg-green-600 text-white px-6 py-3 rounded-xl disabled:opacity-50"
          >
            Submit Assessment
          </button>
        ) : (
          <>
            <div className="bg-indigo-50 p-5 rounded-xl">
              <h3 className="text-xl font-bold">
                Your Score: {
                  assessmentQuestions.filter(
                    (q, index) =>
                      assessmentAnswers[index] === q.correctAnswer
                  ).length
                } / {assessmentQuestions.length}
              </h3>

              <p className="mt-2">
                Percentage: {
                  Math.round(
                    (assessmentQuestions.filter(
                      (q, index) =>
                        assessmentAnswers[index] === q.correctAnswer
                    ).length / assessmentQuestions.length) * 100
                  )
                }%
              </p>
            </div>

            <button
              onClick={generateAssessment}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl"
            >
              Try Another Assessment
            </button>
          </>
        )}
      </div>
    )}
  </div>
)}

    {/* KNOWLEDGE GAPS */}
{activeTab === "Knowledge Gaps" && (
  <div className="bg-white rounded-2xl p-8 border">
    <div className="text-4xl mb-4">🎯</div>

    <h3 className="text-xl font-bold">
      Knowledge Gap Analysis
    </h3>

    <p className="text-gray-500 mt-3">
      Discover your strong and weak areas based on your latest assessment.
    </p>

    {assessmentSubmitted && assessmentQuestions.length > 0 ? (
      (() => {
        const topicResults: Record<
          string,
          { correct: number; total: number }
        > = {};

        assessmentQuestions.forEach((q, index) => {
          const topic = q.topic || "General";
          
          if (!topicResults[topic]) {
            topicResults[topic] = { correct: 0, total: 0 };
          }

          topicResults[topic].total += 1;

          if (assessmentAnswers[index] === q.correctAnswer) {
            topicResults[topic].correct += 1;
          }
        });

        const topics = Object.entries(topicResults);

        return (
          <div className="mt-8 space-y-5">
            <div className="bg-indigo-50 p-5 rounded-xl">
              <h4 className="font-bold text-lg">Assessment Summary</h4>
              <p className="mt-2">
                Score: {
                  assessmentQuestions.filter(
                    (q, index) =>
                      assessmentAnswers[index] === q.correctAnswer
                  ).length
                } / {assessmentQuestions.length}
              </p>
            </div>

            <h4 className="font-bold text-lg">Topic Performance</h4>

            {topics.map(([topic, result]) => {
              const percentage = Math.round(
                (result.correct / result.total) * 100
              );

              return (
                <div key={topic} className="border p-4 rounded-xl">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold">{topic}</span>
                    <span className="text-sm">{percentage}%</span>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${
                        percentage >= 70
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <p className="text-sm text-gray-500 mt-2">
                    {result.correct} correct out of {result.total}
                  </p>

                  <p className={`text-sm font-semibold mt-1 ${
                    percentage >= 70
                      ? "text-green-600"
                      : "text-red-600"
                  }`}>
                    {percentage >= 70
                      ? "Strong Area"
                      : "Needs Improvement"}
                  </p>
                </div>
              );
            })}

            <div className="bg-yellow-50 p-5 rounded-xl">
              <h4 className="font-bold">Study Recommendation</h4>
              <p className="text-sm mt-2">
                {topics.some(([, result]) =>
                  (result.correct / result.total) * 100 < 70
                )
                  ? "Focus more on topics marked as Needs Improvement. Review your study materials and try another assessment."
                  : "Great work! Your performance is strong across all assessed topics. Continue practising to maintain your progress."}
              </p>
            </div>
          </div>
        );
      })()
    ) : (
      <div className="mt-8 bg-indigo-50 p-6 rounded-xl">
        <p className="font-semibold text-indigo-700">
          No assessment data yet.
        </p>

        <p className="text-sm text-gray-500 mt-2">
          Complete and submit an assessment to discover your knowledge gaps.
        </p>

        <button
          onClick={() => setActiveTab("AI Assessment")}
          className="mt-4 bg-indigo-600 text-white px-5 py-2 rounded-lg"
        >
          Take Assessment
        </button>
      </div>
    )}
  </div>
)}

        {/* FOOTER */}
        <footer className="mt-12 text-center text-xs text-gray-400">
          © 2026 GapFinder AI | Learn Smarter. Identify Gaps. Improve Faster.
        </footer>

      </main>
    </div>
  );
}
