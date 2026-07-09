import React, { useState, useEffect } from "react";
import { Course, Lesson, ExecuteResult } from "../types";
import { Play, RotateCcw, Download, CheckCircle, XCircle, AlertCircle, Terminal } from "lucide-react";

interface LessonRunnerProps {
  course: Course;
  initialLessonId?: string;
  onLessonComplete: (lessonId: string, xpGained: number) => void;
}

export default function LessonRunner({
  course,
  initialLessonId,
  onLessonComplete,
}: LessonRunnerProps) {
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [code, setCode] = useState<string>("");
  const [executing, setExecuting] = useState<boolean>(false);
  const [result, setResult] = useState<ExecuteResult | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());

  const currentLesson = course.lessons[activeLessonIdx] || course.lessons[0];

  useEffect(() => {
    if (initialLessonId) {
      const idx = course.lessons.findIndex((l) => l.id === initialLessonId);
      if (idx !== -1) {
        setActiveLessonIdx(idx);
      }
    }
  }, [initialLessonId, course]);

  useEffect(() => {
    if (currentLesson) {
      setCode(currentLesson.starterCode);
      setResult(null);
    }
  }, [currentLesson]);

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset your solution back to the starting code?")) {
      setCode(currentLesson.starterCode);
      setResult(null);
    }
  };

  const handleRun = async () => {
    setExecuting(true);
    setResult(null);
    try {
      const response = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: course.language,
          code: code,
          tests: currentLesson.tests,
        }),
      });

      if (!response.ok) {
        throw new Error("Local sandboxed execution service returned an error.");
      }

      const runResult: ExecuteResult = await response.json();
      setResult(runResult);

      // If all tests passed, add to completed lessons and trigger parent XP gain!
      if (runResult.success && runResult.testResults.every((t) => t.passed)) {
        if (!completedLessons.has(currentLesson.id)) {
          const newCompleted = new Set(completedLessons);
          newCompleted.add(currentLesson.id);
          setCompletedLessons(newCompleted);
          onLessonComplete(currentLesson.id, 100); // 100 XP per completed lesson
        }
      }
    } catch (err: any) {
      console.error(err);
      setResult({
        success: false,
        stdout: "",
        stderr: err.message || "Failed to contact the sandbox container runner.",
        testResults: [],
      });
    } finally {
      setExecuting(false);
    }
  };

  const handleDownload = () => {
    // Generate an offline archive containing the exercise
    const payload = {
      title: currentLesson.title,
      language: course.language,
      fileName: currentLesson.fileName,
      readme: `=========================================
FORGELANG OFFLINE EXERCISE ARCHIVE
=========================================
Topic: ${currentLesson.title}
Track: ${course.language.toUpperCase()} (${course.level})

INSTRUCTIONS:
-----------------------------------------
${currentLesson.body.replace(/<[^>]*>/g, "")}

TEST CASES / OBJECTIVES:
-----------------------------------------
${currentLesson.tests.map((t, i) => `${i + 1}. ${t}`).join("\n")}

RUN LOCALLY:
-----------------------------------------
To test your solution locally, install the language compiler/runtime, write your code inside "${currentLesson.fileName}", and execute.
`,
      solution: code,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `forgelang_${course.language}_${currentLesson.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    a.remove();
  };

  return (
    <div className="w-full">
      {/* Lesson Header Navigation */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <span className="font-mono text-xs font-bold text-[#5C616D]">
            Track: {course.language.toUpperCase()} ({course.level})
          </span>
          <h2 className="text-xl font-mono font-bold text-white">{course.title}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#2A2D35] rounded overflow-hidden bg-[#16191F] min-h-[640px]">
        {/* Left column: Sub-lessons list (GutterNav) */}
        <div className="lg:col-span-2 bg-[#0F1115] border-r border-[#2A2D35] py-4 flex flex-col justify-between">
          <div>
            <div className="px-4 pb-3 border-b border-[#2A2D35] mb-3">
              <span className="font-mono text-[10px] font-bold text-[#5C616D] uppercase tracking-wider">
                curriculum outline
              </span>
            </div>
            <div className="flex lg:flex-col overflow-x-auto lg:overflow-x-visible px-2 lg:px-0 gap-1 lg:gap-0">
              {course.lessons.map((lesson, idx) => {
                const isCompleted = completedLessons.has(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    onClick={() => {
                      setActiveLessonIdx(idx);
                      setResult(null);
                    }}
                    className={`w-full text-left px-4 py-2.5 font-mono text-xs transition-all border-l-2 flex-shrink-0 lg:flex-shrink flex items-center justify-between ${
                      activeLessonIdx === idx
                        ? "bg-[#16191F] text-white font-bold border-l-[#F27D26]"
                        : "text-[#9499A5] border-l-transparent hover:text-white hover:bg-[#1C2128]"
                    }`}
                  >
                    <span className="truncate">
                      L{String(idx + 1).padStart(2, "0")} {lesson.title}
                    </span>
                    {isCompleted && <CheckCircle className="w-3.5 h-3.5 text-[#1FAA59] inline ml-2" />}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="p-4 hidden lg:block border-t border-[#2A2D35]">
            <span className="font-mono text-[10px] text-[#5C616D]">
              Complete all lessons to earn a course graduation badge!
            </span>
          </div>
        </div>

        {/* Center column: Graded markdown instructions */}
        <div className="lg:col-span-5 p-6 border-r border-[#2A2D35] bg-[#0F1115] flex flex-col justify-between overflow-y-auto max-h-[680px]">
          <div>
            <span className="font-mono text-[10px] font-bold text-[#F27D26] bg-[#1C2128] border border-[#2A2D35] py-0.5 px-2 rounded uppercase inline-block mb-3">
              {currentLesson.level}
            </span>
            <h1 className="text-xl font-mono font-bold text-white mb-4">
              {currentLesson.title}
            </h1>
            <div
              className="prose prose-sm text-sm text-[#9499A5] space-y-4 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: currentLesson.body }}
            />

            {/* Render direct tests requirements list */}
            <div className="mt-6 pt-5 border-t border-[#2A2D35]">
              <h4 className="font-mono text-xs font-bold text-white mb-2 uppercase tracking-wide">
                Test Cases:
              </h4>
              <ul className="space-y-1.5 font-mono text-xs text-[#9499A5]">
                {currentLesson.tests.map((test, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-[#F27D26] font-bold">↳</span>
                    <span>{test}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-[#2A2D35] pt-4 mt-6 flex justify-between items-center text-xs font-mono text-[#5C616D]">
            <span>File context: {currentLesson.fileName}</span>
            <span>Est: 15 mins</span>
          </div>
        </div>

        {/* Right column: Terminal & Source Editor */}
        <div className="lg:col-span-5 flex flex-col bg-[#0D0D0D] text-[#E0E0E0]">
          {/* Editor Header */}
          <div className="bg-[#16191F] px-4 py-2 border-b border-[#2A2D35] flex justify-between items-center">
            <span className="font-mono text-xs text-[#9499A5] flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-[#F27D26]" />
              {currentLesson.fileName}
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={handleReset}
                id="reset-lesson-btn"
                title="Reset solution to original state"
                className="p-1.5 text-[#9499A5] hover:text-white hover:bg-[#1C2128] rounded transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={handleDownload}
                id="download-lesson-btn"
                title="Download exercise package for local use"
                className="p-1.5 text-[#9499A5] hover:text-white hover:bg-[#1C2128] rounded transition-colors flex items-center gap-1"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline text-[10px] font-mono">offline bundle</span>
              </button>
            </div>
          </div>

          {/* Interactive Editable Code Area */}
          <div className="relative flex-1 flex" style={{ minHeight: "280px" }}>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
              className="w-full h-full p-4 bg-[#0D0D0D] text-[#D4D4D4] font-mono text-xs leading-relaxed outline-none border-none resize-none focus:ring-0"
              style={{
                tabSize: 4,
                fontFamily: "var(--mono)",
              }}
            />
          </div>

          {/* Execution triggers */}
          <div className="bg-[#16191F] p-3 border-t border-[#2A2D35] flex justify-end">
            <button
              onClick={handleRun}
              disabled={executing}
              id="run-code-btn"
              className={`flex items-center gap-1.5 font-mono text-xs font-bold py-2 px-6 rounded transition-all ${
                executing
                  ? "bg-[#2A2D35] text-[#5C616D] opacity-50 cursor-not-allowed"
                  : "bg-[#F27D26] text-black hover:bg-[#FF8D3B] shadow-lg shadow-orange-950/20"
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              {executing ? "compiling & executing..." : "run test suite"}
            </button>
          </div>

          {/* Console / Diagnostics Output Panel */}
          <div className="bg-[#0F1115] border-t border-[#2A2D35] p-4 max-h-[220px] overflow-y-auto font-mono text-xs">
            <div className="text-[#5C616D] border-b border-[#2A2D35] pb-1.5 mb-2 flex justify-between items-center">
              <span>SANDBOX TERMINAL OUTPUT</span>
              <span>{executing ? "RUNNING" : "READY"}</span>
            </div>

            {/* Standard error or compile panics */}
            {result && result.stderr && (
              <div className="text-[#F44336] whitespace-pre-wrap mb-4 bg-[#F44336]/10 border border-[#F44336]/20 p-2.5 rounded flex gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Execution Error:</div>
                  <pre className="font-mono text-xs whitespace-pre-wrap leading-relaxed mt-1 text-[#F44336]">{result.stderr}</pre>
                </div>
              </div>
            )}

            {/* Standard output log */}
            {result && result.stdout && (
              <div className="text-[#E0E0E0] mb-4">
                <div className="text-[#5C616D] font-bold mb-1">&gt;_ STDOUT:</div>
                <pre className="bg-black/30 p-2.5 rounded border border-[#2A2D35] font-mono text-xs whitespace-pre-wrap">{result.stdout}</pre>
              </div>
            )}

            {/* Test Case Suite Breakdown */}
            {result && result.testResults && result.testResults.length > 0 && (
              <div>
                <div className="text-[#5C616D] font-bold mb-2">GRADED TEST CASES:</div>
                <div className="space-y-1.5">
                  {result.testResults.map((t, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start justify-between gap-4 p-2 rounded border text-xs ${
                        t.passed
                          ? "bg-[#00ADD8]/10 border-[#00ADD8]/20 text-[#00ADD8]"
                          : "bg-[#F44336]/10 border-[#F44336]/20 text-[#F44336]"
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {t.passed ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{t.name}</span>
                      </div>
                      <div className="text-[10px] font-bold">
                        {t.passed ? "PASSED" : `EXPECTED: ${t.expected} | GOT: ${t.actual}`}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 text-right">
                  {result.testResults.every((t) => t.passed) ? (
                    <span className="text-[#00ADD8] font-bold">🎉 LESSON PASSED! +100 XP added to account.</span>
                  ) : (
                    <span className="text-[#F44336] font-bold">❌ Some requirements failed. Adjust code and rerun.</span>
                  )}
                </div>
              </div>
            )}

            {!result && !executing && (
              <span className="text-[#5C616D] block italic py-4">
                // Click "Run Test Suite" to verify your solution against the containerized runner.
              </span>
            )}
            {executing && (
              <span className="text-[#F27D26] block italic py-4 animate-pulse">
                // Provisioning container worker... compiling code... running tests...
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
