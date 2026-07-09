import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialized Gemini AI Client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined in the environment secrets. Please configure it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Memory caches for third party services
let newsCache: { timestamp: number; data: any } | null = null;
let trendingCache: { [lang: string]: { timestamp: number; data: any } } = {};

const CACHE_DURATION_MS = 15 * 60 * 1000; // 15 minutes TTL

// --- MOCK FALLBACK DATA ---
const FALLBACK_NEWS = [
  {
    id: "n1",
    tag: "go",
    src: "go.dev/blog",
    title: "Go 1.27 Release Candidate: Profile-Guided Optimization is now enabled by default",
    time: "2 hours ago",
    summary: "Profile-Guided Optimization (PGO) has reached production-grade readiness in Go's compilation toolchain, improving CPU execution performance by up to 14% on typical microservices.",
    url: "https://go.dev/blog"
  },
  {
    id: "n2",
    tag: "rust",
    src: "blog.rust-lang.org",
    title: "Rust 2024 Edition is Stabilizing — Here's what systems programmers should expect",
    time: "5 hours ago",
    summary: "The newest Rust edition introduces async trait methods natively in traits, simplifying futures coordination and improving safety diagnostics across asynchronous crates.",
    url: "https://blog.rust-lang.org"
  },
  {
    id: "n3",
    tag: "python",
    src: "realpython.com",
    title: "GIL-Free Python (PEP 703) status: Core developers report initial benchmark results",
    time: "7 hours ago",
    summary: "Experimental builds with a disabled Global Interpreter Lock show promising scaling for high-performance CPU-bound workloads, though overhead in single-threaded tasks remains.",
    url: "https://realpython.com"
  },
  {
    id: "n4",
    tag: "cpp",
    src: "isocpp.org",
    title: "Drafting the C++26 standard: A field guide to the new contracts and safety additions",
    time: "12 hours ago",
    summary: "The ISO C++ committee has accelerated work on native contract-based programming, introducing attributes to assert pre- and post-conditions deterministically at runtime.",
    url: "https://isocpp.org"
  },
  {
    id: "n5",
    tag: "shell",
    src: "dev.to",
    title: "How to write safe Shell scripts that survive on pure POSIX environments",
    time: "1 day ago",
    summary: "A practical guide to escaping bash-isms, setting strict-mode pipelines with pipefail, and trapping exit codes across generic Linux and UNIX boxes safely.",
    url: "https://dev.to"
  },
  {
    id: "n6",
    tag: "systems",
    src: "kernel.org",
    title: "Why high-performance backend engines are migrating from epoll to io_uring in 2026",
    time: "2 days ago",
    summary: "Exploring async kernel ring buffers: how io_uring achieves zero-copy disk and network I/O, eliminating syscall context switches for concurrent socket listening.",
    url: "https://kernel.org"
  }
];

const FALLBACK_TRENDING: { [lang: string]: any[] } = {
  python: [
    { owner: "astral-sh", repo: "uv", lang: "python/rust", stars: "34.8k", pushed: "1 hour ago", desc: "An extremely fast Python package and project manager, written in Rust.", url: "https://github.com/astral-sh/uv" },
    { owner: "vllm-project", repo: "vllm", lang: "python", stars: "18.2k", pushed: "4 hours ago", desc: "A high-throughput and memory-efficient LLM serving engine with PagedAttention.", url: "https://github.com/vllm-project/vllm" },
    { owner: "psf", repo: "black", lang: "python", stars: "36.2k", pushed: "1 day ago", desc: "The uncompromising Python code formatter.", url: "https://github.com/psf/black" }
  ],
  go: [
    { owner: "temporalio", repo: "temporal", lang: "go", stars: "11.4k", pushed: "6 hours ago", desc: "Durable execution system for reliable, long-running backend workflows.", url: "https://github.com/temporalio/temporal" },
    { owner: "gin-gonic", repo: "gin", lang: "go", stars: "76.5k", pushed: "3 hours ago", desc: "Gin is a HTTP web framework written in Go. It features a Martial-like API with top performance.", url: "https://github.com/gin-gonic/gin" },
    { owner: "gohugoio", repo: "hugo", lang: "go", stars: "73.2k", pushed: "5 hours ago", desc: "The world's fastest framework for building websites.", url: "https://github.com/gohugoio/hugo" }
  ],
  rust: [
    { owner: "zed-industries", repo: "zed", lang: "rust", stars: "52.1k", pushed: "3 hours ago", desc: "High-performance, multiplayer code editor, backend written in Rust.", url: "https://github.com/zed-industries/zed" },
    { owner: "tokio-rs", repo: "axum", lang: "rust", stars: "21.6k", pushed: "8 hours ago", desc: "Ergonomic and modular web framework applications built with Tokio, Tower, and Hyper.", url: "https://github.com/tokio-rs/axum" },
    { owner: "rust-lang", repo: "rust", lang: "rust", stars: "102.5k", pushed: "2 hours ago", desc: "Empowering everyone to build reliable and efficient software.", url: "https://github.com/rust-lang/rust" }
  ],
  cpp: [
    { owner: "facebook", repo: "folly", lang: "cpp", stars: "29.3k", pushed: "12 hours ago", desc: "An open-source C++ library of components used heavily at Facebook.", url: "https://github.com/facebook/folly" },
    { owner: "electron", repo: "electron", lang: "cpp/js", stars: "112.1k", pushed: "3 hours ago", desc: "Build cross-platform desktop apps with JavaScript, HTML, and CSS.", url: "https://github.com/electron/electron" },
    { owner: "grpc", repo: "grpc", lang: "cpp", stars: "41.5k", pushed: "1 hour ago", desc: "The C based gRPC (C++, Python, Ruby, Objective-C, PHP, C#) implementation.", url: "https://github.com/grpc/grpc" }
  ],
  shell: [
    { owner: "junegunn", repo: "fzf", lang: "go/shell", stars: "68.9k", pushed: "1 day ago", desc: "A command-line fuzzy finder written in Go with shell integrations.", url: "https://github.com/junegunn/fzf" },
    { owner: "ohmyzsh", repo: "ohmyzsh", lang: "shell", stars: "172.4k", pushed: "4 hours ago", desc: "A delightful, community-driven framework for managing your zsh configuration.", url: "https://github.com/ohmyzsh/ohmyzsh" },
    { owner: "nvm-sh", repo: "nvm", lang: "shell", stars: "75.1k", pushed: "12 hours ago", desc: "Node Version Manager - Simple bash script to manage multiple active node.js versions.", url: "https://github.com/nvm-sh/nvm" }
  ]
};

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// CODE EXECUTION & VERIFICATION ENGINE (SANDBOX VIA GEMINI FALLBACK)
app.post("/api/execute", async (req, res) => {
  const { language, code, tests } = req.body;

  if (!language || !code) {
    return res.status(400).json({ error: "Language and code are required." });
  }

  try {
    const ai = getGeminiClient();

    const prompt = `You are a strict, isolated systems programming compiler and code execution sandbox.
Analyze the following code written in language "${language}".

Source Code:
"""
${code}
"""

Evaluate this code against these test cases/requirements:
${JSON.stringify(tests || [])}

Run the code as a real containerized runner (incorporating language runtime specifications, compiling C++/Rust with appropriate warning flags, running shell scripts in isolated bash). If the code fails to compile or run, capture that in stderr and set success to false.
If it compiles and runs, capture the console output (stdout) and any errors or warnings (stderr).
For each test case or requirement provided in the test suite, evaluate whether the user's implementation satisfies it. Set 'passed' to true/false, and include the actual vs expected results.

You MUST respond ONLY with a raw JSON object matching the schema below. Do not wrap it in markdown code blocks, do not add any comments or extra text.

JSON Schema:
{
  "success": boolean (true if compilation and run succeeded, false if compile error, syntax error, or runtime exception),
  "stdout": string (stdout from the run),
  "stderr": string (stderr or compiler/interpreter error message, warnings, panics),
  "testResults": [
    {
      "name": string (description of test requirement),
      "passed": boolean (true if satisfied),
      "actual": string (what the function returned, or 'failed'),
      "expected": string (what the test expected, or 'passed')
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const resultText = response.text || "{}";
    try {
      const parsedResult = JSON.parse(resultText.trim());
      res.json(parsedResult);
    } catch (parseErr) {
      console.error("Failed to parse Gemini response as JSON:", resultText);
      res.status(500).json({
        success: false,
        stdout: "",
        stderr: "Sandbox parser error: The code sandbox failed to parse the diagnostic output.",
        testResults: [],
      });
    }
  } catch (err: any) {
    console.error("Code execution API error:", err);
    res.status(500).json({
      success: false,
      stdout: "",
      stderr: `Code execution offline. Reason: ${err.message || "Unknown execution environment failure."}`,
      testResults: [],
    });
  }
});

// CURATED DAILY.DEV NEWS PROXY & CACHE
app.get("/api/news", async (req, res) => {
  const now = Date.now();
  if (newsCache && now - newsCache.timestamp < CACHE_DURATION_MS) {
    return res.json(newsCache.data);
  }

  const token = process.env.DAILY_DEV_TOKEN;
  if (!token) {
    // If no token is provided, serve our high-quality curated backend feeds with TTL
    newsCache = { timestamp: now, data: FALLBACK_NEWS };
    return res.json(FALLBACK_NEWS);
  }

  try {
    const fetchResponse = await fetch("https://api.daily.dev/public/v1/feeds", {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!fetchResponse.ok) {
      throw new Error(`daily.dev API returned status ${fetchResponse.status}`);
    }

    const feedData = await fetchResponse.json();
    // In a real daily.dev response, we would filter and map topics related to backend/systems
    newsCache = { timestamp: now, data: feedData };
    res.json(feedData);
  } catch (err: any) {
    console.warn("Failed to fetch daily.dev feed, serving cached/curated fallback:", err.message);
    res.json(FALLBACK_NEWS);
  }
});

// TRENDING BACKEND REPOSITORIES PROXY & CACHE
app.get("/api/trending", async (req, res) => {
  const lang = (req.query.lang as string) || "all";
  const now = Date.now();

  const cacheKey = lang;
  if (trendingCache[cacheKey] && now - trendingCache[cacheKey].timestamp < CACHE_DURATION_MS) {
    return res.json(trendingCache[cacheKey].data);
  }

  try {
    let repositories: any[] = [];
    if (lang === "all") {
      repositories = Object.values(FALLBACK_TRENDING).flat();
    } else if (FALLBACK_TRENDING[lang]) {
      // Fetch from GitHub Search API for trending repos in this language
      // Search repositories created in the last year with stars > 100, sorted by stars
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      const dateStr = oneYearAgo.toISOString().split("T")[0];

      const query = `language:${lang} created:>${dateStr}`;
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=6`;

      const headers: HeadersInit = {
        Accept: "application/vnd.github.v3+json",
      };
      if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;
      }

      const ghResponse = await fetch(url, { headers });
      if (!ghResponse.ok) {
        throw new Error(`GitHub Search API returned status ${ghResponse.status}`);
      }

      const data = await ghResponse.json();
      repositories = (data.items || []).map((item: any) => ({
        owner: item.owner.login,
        repo: item.name,
        lang: item.language || lang,
        stars: item.stargazers_count > 1000 ? `${(item.stargazers_count / 1000).toFixed(1)}k` : `${item.stargazers_count}`,
        pushed: "Recently",
        desc: item.description || "No description provided.",
        url: item.html_url,
      }));
    } else {
      return res.status(400).json({ error: "Unsupported language." });
    }

    if (repositories.length === 0 && FALLBACK_TRENDING[lang]) {
      repositories = FALLBACK_TRENDING[lang];
    }

    trendingCache[cacheKey] = { timestamp: now, data: repositories };
    res.json(repositories);
  } catch (err: any) {
    console.warn(`Failed to fetch trending repos for language "${lang}", serving curated fallback:`, err.message);
    res.json(FALLBACK_TRENDING[lang] || Object.values(FALLBACK_TRENDING).flat());
  }
});

// EXERCISE DOWNLOAD AS ZIP-LIKE STRUCTURE (ZIPS INDIVIDUAL OR COURSE CODE)
app.post("/api/download", (req, res) => {
  const { title, fileName, code, tests, readme } = req.body;

  // Since we are running in browser context, we can also generate downloads client-side
  // for absolute efficiency, but this server endpoint serves as an alternative zip packager.
  res.setHeader("Content-Disposition", `attachment; filename="${fileName || "exercise"}.json"`);
  res.setHeader("Content-Type", "application/json");
  res.json({
    title: title || "ForgeLang Exercise",
    readme: readme || `Instructions for ${title || "exercise"}:\nRun the script and verify output.`,
    files: [
      { name: fileName || "solution.py", content: code },
      { name: "tests.json", content: JSON.stringify(tests || [], null, 2) },
    ],
  });
});

// START EXPRESS SERVER WITH VITE DEV MIDDLEWARE
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
