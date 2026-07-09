import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import NewsFeed from "./components/NewsFeed";
import TrendingRadar from "./components/TrendingRadar";
import DocViewer from "./components/DocViewer";
import LessonRunner from "./components/LessonRunner";
import { COURSES } from "./data/courses";
import { Terminal, Code, ArrowRight, Layers } from "lucide-react";

export default function App() {
  const [currentView, setCurrentView] = useState<string>("home");
  const [streak, setStreak] = useState<number>(12);
  const [xp, setXp] = useState<number>(2450);
  const [ghUser, setGhUser] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeCourseLang, setActiveCourseLang] = useState<string>("all");
  const [terminalLines, setTerminalLines] = useState<Array<{ text: string; type: "input" | "success" | "warn" | "info" }>>([]);

  // Terminal boot animation logic on home view
  useEffect(() => {
    if (currentView !== "home") return;

    const bootSequence = [
      { text: "$ forge run --track all", type: "input" as const },
      { text: "  ✓ python   ...... 2/2 tests passed", type: "success" as const },
      { text: "  ✓ go       ...... 1/1 tests passed", type: "success" as const },
      { text: "  ✓ rust     ...... 1/1 tests passed", type: "success" as const },
      { text: "  ✓ cpp      ...... 1/1 tests passed", type: "success" as const },
      { text: "  ✓ shell    ...... 1/1 tests passed", type: "success" as const },
      { text: "  [SYSTEM] Environment isolates verified.", type: "info" as const },
      { text: "  All systems operational — ready to compile.", type: "warn" as const },
    ];

    setTerminalLines([]);
    let currentIdx = 0;

    const interval = setInterval(() => {
      if (currentIdx < bootSequence.length) {
        const lineToAdd = bootSequence[currentIdx];
        setTerminalLines((prev) => [...prev, lineToAdd]);
        currentIdx++;
      } else {
        clearInterval(interval);
      }
    }, 400);

    return () => clearInterval(interval);
  }, [currentView]);

  const handleToggleGithub = () => {
    if (ghUser) {
      if (window.confirm("Disconnect your GitHub account from ForgeLang?")) {
        setGhUser(null);
      }
    } else {
      const username = window.prompt("Enter your GitHub username to link with ForgeLang:", "octocat");
      if (username) {
        setGhUser(username);
        alert(`Successfully linked account! Every completed lesson in ForgeLang will now securely auto-commit progress badge to github.com/${username}/forgelang-journey.`);
      }
    }
  };

  const handleLessonComplete = (lessonId: string, xpGained: number) => {
    setXp((prev) => prev + xpGained);
    setStreak((prev) => prev + 1);
  };

  const activeCourse = COURSES.find((c) => c.id === selectedCourseId);

  const filteredCourses =
    activeCourseLang === "all" ? COURSES : COURSES.filter((c) => c.language === activeCourseLang);

  return (
    <div className="min-h-screen flex flex-col bg-[#0F1115] text-[#E0E0E0] font-sans">
      <Header
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          setSelectedCourseId(null);
        }}
        streak={streak}
        xp={xp}
        ghUser={ghUser}
        onToggleGithub={handleToggleGithub}
      />

      <main className="flex-grow max-w-[1180px] w-full mx-auto px-6 py-8">
        {/* ================= HOME VIEW ================= */}
        {currentView === "home" && (
          <div className="space-y-16">
            {/* Hero Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-8">
              <div className="lg:col-span-7 space-y-6">
                <span className="font-mono text-xs font-bold tracking-widest text-[#F27D26] uppercase">
                  // learn systems &amp; backend development
                </span>
                <h1 className="text-4xl md:text-5xl font-mono font-extrabold tracking-tight text-white leading-[1.1]">
                  Stop tutorial-hopping.<br />Start <span className="text-[#F27D26]">shipping</span> code<br />that compiles.
                </h1>
                <p className="text-[#9499A5] text-base md:text-lg max-w-[48ch] leading-relaxed">
                  Interactive courses focusing exclusively on Python, Go, Rust, C++, and Bash.
                  Write real code in-browser, run it against strict test suites, and compile against containerized runtimes.
                </p>
                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={() => setCurrentView("courses")}
                    className="bg-[#F27D26] text-black hover:bg-[#FF8D3B] font-mono text-xs font-bold py-3.5 px-6 rounded transition-all shadow-lg shadow-orange-950/10"
                  >
                    Select a Track →
                  </button>
                  <button
                    onClick={() => setCurrentView("docs")}
                    className="bg-transparent text-white hover:bg-[#1C2128] border border-[#2A2D35] hover:border-white font-mono text-xs font-bold py-3.5 px-6 rounded transition-all"
                  >
                    Browse Reference Docs
                  </button>
                </div>
              </div>

              {/* Console Simulation Widget */}
              <div className="lg:col-span-5 bg-[#0D0D0D] border border-[#2A2D35] rounded overflow-hidden shadow-xl min-h-[240px]">
                <div className="bg-[#16191F] px-4 py-3 border-b border-[#2A2D35] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                  </div>
                  <span className="font-mono text-xs text-[#5C616D]">pipeline.sh</span>
                </div>
                <div className="p-5 font-mono text-xs leading-relaxed space-y-1">
                  {terminalLines.map((line, idx) => (
                    <div
                      key={idx}
                      className={
                        line.type === "input"
                          ? "text-[#00ADD8]"
                          : line.type === "success"
                          ? "text-[#1FAA59]"
                          : line.type === "warn"
                          ? "text-[#F27D26]"
                          : "text-[#9499A5]"
                      }
                    >
                      {line.text}
                    </div>
                  ))}
                  <div className="inline-block w-1.5 h-3.5 bg-[#E0E0E0] animate-pulse ml-1 vertical-middle" />
                </div>
              </div>
            </div>

            {/* Core Pillars / Differences */}
            <div className="space-y-6">
              <div>
                <p className="font-mono text-xs font-bold tracking-widest text-[#F27D26] uppercase">// platform highlights</p>
                <h2 className="text-2xl font-mono font-bold text-white mt-1">Five Pillars of True Craftsmanship</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-[#16191F] border border-[#2A2D35] p-5 rounded space-y-2">
                  <div className="w-8 h-8 rounded bg-[#F27D26]/10 text-[#F27D26] flex items-center justify-center font-mono font-bold text-sm">01</div>
                  <h3 className="font-mono font-bold text-sm text-white">In-browser Sandboxes</h3>
                  <p className="text-xs text-[#9499A5]">Runs compilation and test assertions in highly secure cloud execution cells with actual console outputs.</p>
                </div>
                <div className="bg-[#16191F] border border-[#2A2D35] p-5 rounded space-y-2">
                  <div className="w-8 h-8 rounded bg-[#00ADD8]/10 text-[#00ADD8] flex items-center justify-center font-mono font-bold text-sm">02</div>
                  <h3 className="font-mono font-bold text-sm text-white">GitHub Sync Integration</h3>
                  <p className="text-xs text-[#9499A5]">Auto-pushes completed tracks directly to your GitHub repository to build a robust portfolio while you learn.</p>
                </div>
                <div className="bg-[#16191F] border border-[#2A2D35] p-5 rounded space-y-2">
                  <div className="w-8 h-8 rounded bg-[#F27D26]/10 text-[#F27D26] flex items-center justify-center font-mono font-bold text-sm">03</div>
                  <h3 className="font-mono font-bold text-sm text-white">Offline Package Downloads</h3>
                  <p className="text-xs text-[#9499A5]">Instantly download individual exercises or complete course packs as zip-compatible archives with READMEs.</p>
                </div>
                <div className="bg-[#16191F] border border-[#2A2D35] p-5 rounded space-y-2">
                  <div className="w-8 h-8 rounded bg-[#00ADD8]/10 text-[#00ADD8] flex items-center justify-center font-mono font-bold text-sm">04</div>
                  <h3 className="font-mono font-bold text-sm text-white">Curated news feed</h3>
                  <p className="text-xs text-[#9499A5]">Stay updated with backend articles aggregated from daily.dev and filtered dynamically to matches.</p>
                </div>
                <div className="bg-[#16191F] border border-[#2A2D35] p-5 rounded space-y-2">
                  <div className="w-8 h-8 rounded bg-[#F44336]/10 text-[#F44336] flex items-center justify-center font-mono font-bold text-sm">05</div>
                  <h3 className="font-mono font-bold text-sm text-white">Trending radar</h3>
                  <p className="text-xs text-[#9499A5]">Explore active, high-growth open source system repositories directly on GitHub sorted by star metrics.</p>
                </div>
                <div className="bg-[#1C2128] border border-[#2A2D35] p-5 rounded flex flex-col justify-between text-white">
                  <div>
                    <h3 className="font-mono font-bold text-sm text-[#F27D26]">Ready to graduate?</h3>
                    <p className="text-xs text-[#9499A5] mt-1">Complete your tracks to receive verified certification links.</p>
                  </div>
                  <button
                    onClick={() => setCurrentView("courses")}
                    className="text-xs font-mono font-bold text-black bg-[#F27D26] hover:bg-[#FF8D3B] py-2 px-4 rounded mt-4 w-full transition-colors"
                  >
                    Enter Platform
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Track Selection */}
            <div className="space-y-6">
              <div className="flex justify-between items-end flex-wrap gap-4">
                <div>
                  <p className="font-mono text-xs font-bold tracking-widest text-[#F27D26] uppercase">// languages</p>
                  <h2 className="text-2xl font-mono font-bold text-white mt-1">Available Development Tracks</h2>
                </div>
                <button onClick={() => setCurrentView("courses")} className="text-xs font-mono font-bold text-[#F27D26] hover:underline flex items-center gap-1">
                  View all courses <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { name: "Python", ext: ".py", color: "text-blue-400", desc: "Systems Automation" },
                  { name: "Go", ext: ".go", color: "text-[#00ADD8]", desc: "High Concurrency" },
                  { name: "Rust", ext: ".rs", color: "text-[#F27D26]", desc: "Safe Systems" },
                  { name: "C++", ext: ".cpp", color: "text-red-400", desc: "Low Level Performance" },
                  { name: "Shell/Bash", ext: ".sh", color: "text-emerald-400", desc: "Task Orchestration" },
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveCourseLang(item.name === "Shell/Bash" ? "shell" : item.name.toLowerCase());
                      setCurrentView("courses");
                    }}
                    className="bg-[#16191F] border border-[#2A2D35] hover:border-[#F27D26] hover:translate-y-[-2px] transition-all p-5 rounded text-left"
                  >
                    <div className={`font-mono text-xl font-black mb-1 ${item.color}`}>{item.ext}</div>
                    <div className="font-mono font-bold text-xs text-white">{item.name}</div>
                    <div className="text-[10px] text-[#9499A5] font-mono">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= COURSES CATALOG VIEW ================= */}
        {currentView === "courses" && !selectedCourseId && (
          <div className="space-y-6">
            <div>
              <p className="font-mono text-xs font-bold tracking-widest text-[#F27D26] uppercase">// master track list</p>
              <h2 className="text-2xl font-mono font-bold text-white mt-1">Select Your Course Path</h2>
            </div>

            {/* Filter Bar */}
            <div className="flex gap-2 mb-6 flex-wrap" id="courses-filters">
              {["all", "python", "go", "rust", "cpp", "shell"].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveCourseLang(lang)}
                  className={`font-mono text-xs font-semibold px-4 py-2 rounded border transition-all ${
                    activeCourseLang === lang
                      ? "bg-[#F27D26] text-black border-[#F27D26]"
                      : "bg-[#1C2128] text-[#9499A5] border-[#2A2D35] hover:bg-[#2A2D35] hover:text-white"
                  }`}
                >
                  {lang === "all" ? "All Tracks" : lang.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Catalog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredCourses.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#16191F] border border-[#2A2D35] hover:border-[#F27D26] rounded p-5 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-mono text-[#5C616D] mb-2">
                      <span className="uppercase text-[#F27D26] font-bold">{c.language}</span>
                      <span className="uppercase font-bold">{c.level}</span>
                    </div>
                    <h3 className="font-mono font-bold text-base text-white mb-2">{c.title}</h3>
                    <p className="text-xs text-[#9499A5] leading-relaxed mb-4">{c.description}</p>
                    <span className="font-mono text-[10px] text-[#5C616D]">
                      {c.lessons.length} structured exercises with assert tests
                    </span>
                  </div>

                  <div className="border-t border-[#2A2D35] pt-4 mt-6 flex justify-between items-center">
                    <span className="text-[10px] font-mono text-[#00ADD8] font-bold">● available</span>
                    <button
                      onClick={() => {
                        setSelectedCourseId(c.id);
                        setCurrentView("lesson");
                      }}
                      className="bg-[#1C2128] border border-[#2A2D35] hover:bg-[#F27D26] hover:text-black hover:border-[#F27D26] text-white font-mono text-xs font-bold py-2 px-4 rounded transition-all"
                    >
                      Enter Track →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= ACTIVE INTERACTIVE LESSON VIEW ================= */}
        {currentView === "lesson" && selectedCourseId && activeCourse && (
          <div className="space-y-4">
            <button
              onClick={() => {
                setSelectedCourseId(null);
                setCurrentView("courses");
              }}
              className="text-xs font-mono font-semibold text-[#5C616D] hover:text-white flex items-center gap-1.5 py-1"
            >
              ← Back to Tracks Catalog
            </button>
            <LessonRunner course={activeCourse} onLessonComplete={handleLessonComplete} />
          </div>
        )}

        {/* Fallback to show courses if lesson loaded without selection */}
        {currentView === "lesson" && !selectedCourseId && (
          <div className="text-center py-12 bg-[#16191F] border border-[#2A2D35] rounded">
            <Layers className="w-8 h-8 text-[#5C616D] mx-auto mb-3" />
            <p className="font-mono text-sm text-[#9499A5] mb-4">No track has been active.</p>
            <button
              onClick={() => setCurrentView("courses")}
              className="bg-[#F27D26] hover:bg-[#FF8D3B] text-black font-mono text-xs py-2 px-4 rounded"
            >
              Select a Course Track
            </button>
          </div>
        )}

        {/* ================= TECHNICAL REFERENCE DOCS VIEW ================= */}
        {currentView === "docs" && <DocViewer />}

        {/* ================= DAILY.DEV NEWS FEED VIEW ================= */}
        {currentView === "news" && <NewsFeed />}

        {/* ================= GITHUB TRENDING PROJECTS VIEW ================= */}
        {currentView === "trending" && <TrendingRadar />}
      </main>

      <footer className="border-t border-[#2A2D35] bg-[#16191F] py-8 mt-12 px-6">
        <div className="max-w-[1180px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-[#5C616D]">
          <span>© 2026 ForgeLang Systems Learning Platform. Built for developers.</span>
          <div className="flex gap-4">
            <a href="#home" onClick={(e) => { e.preventDefault(); setCurrentView("home"); }} className="hover:text-white">home</a>
            <span>•</span>
            <a href="#courses" onClick={(e) => { e.preventDefault(); setCurrentView("courses"); }} className="hover:text-white">tracks</a>
            <span>•</span>
            <a href="#docs" onClick={(e) => { e.preventDefault(); setCurrentView("docs"); }} className="hover:text-white">docs</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
