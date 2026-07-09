import React, { useState, useEffect } from "react";
import { TrendingRepo } from "../types";
import { Star, Code, ExternalLink, RefreshCw, GitFork } from "lucide-react";

export default function TrendingRadar() {
  const [repos, setRepos] = useState<TrendingRepo[]>([]);
  const [lang, setLang] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrending = async (targetLang: string) => {
    setLoading(true);
    setError(null);
    try {
      const url = targetLang === "all" ? "/api/trending" : `/api/trending?lang=${targetLang}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }
      const data = await res.json();
      setRepos(data);
    } catch (err: any) {
      console.error(err);
      setError("Unable to sync github repositories. Displaying offline trends cache.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrending(lang);
  }, [lang]);

  const filteredRepos = repos.filter((r) => {
    const query = searchQuery.toLowerCase();
    return (
      r.repo.toLowerCase().includes(query) ||
      r.owner.toLowerCase().includes(query) ||
      r.desc.toLowerCase().includes(query)
    );
  });

  return (
    <div className="w-full">
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-[#F27D26] uppercase">// open source trending</p>
          <h2 className="text-2xl font-mono font-bold text-white mt-1">Systems &amp; Backend Radar</h2>
        </div>
        <button
          onClick={() => fetchTrending(lang)}
          id="refresh-repos-btn"
          className="flex items-center gap-2 font-mono text-xs font-semibold px-4 py-2 bg-[#1C2128] hover:bg-[#2A2D35] text-[#9499A5] hover:text-white border border-[#2A2D35] rounded transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          sync radar
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input
          type="text"
          placeholder="Filter repositories by name, owner, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 font-mono text-xs bg-[#1C2128] text-[#E0E0E0] border border-[#2A2D35] px-4 py-3 rounded focus:outline-none focus:border-[#F27D26]"
        />
        <div className="flex gap-1.5 flex-wrap">
          {["all", "python", "go", "rust", "cpp", "shell"].map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`font-mono text-xs font-semibold px-4 py-2.5 rounded border transition-all ${
                lang === l
                  ? "bg-[#F27D26] text-black border-[#F27D26]"
                  : "bg-[#1C2128] text-[#9499A5] border-[#2A2D35] hover:bg-[#2A2D35] hover:text-white"
              }`}
            >
              {l === "all" ? "All Languages" : l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] font-mono text-xs rounded p-3.5 mb-6">
          <span>⚠️ {error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((id) => (
            <div key={id} className="bg-[#16191F] border border-[#2A2D35] rounded p-5 animate-pulse">
              <div className="h-5 bg-[#1C2128] rounded w-1/3 mb-3" />
              <div className="h-4 bg-[#1C2128] rounded w-5/6 mb-4" />
              <div className="flex gap-4">
                <div className="h-4 bg-[#1C2128] rounded w-16" />
                <div className="h-4 bg-[#1C2128] rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredRepos.length === 0 ? (
        <div className="bg-[#16191F] border border-[#2A2D35] rounded py-12 px-6 text-center">
          <Code className="w-8 h-8 text-[#5C616D] mx-auto mb-3" />
          <p className="font-mono text-sm text-[#9499A5]">No matching repositories found on the radar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="repos-grid">
          {filteredRepos.map((r, idx) => (
            <div
              key={`${r.owner}-${r.repo}-${idx}`}
              className="bg-[#16191F] border border-[#2A2D35] hover:border-[#F27D26] rounded p-5 flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono font-bold text-white hover:text-[#F27D26] hover:underline text-sm truncate flex items-center gap-1.5"
                  >
                    <GitFork className="w-4 h-4 text-[#5C616D]" />
                    {r.owner} / {r.repo}
                  </a>
                  <span className="flex items-center gap-1 text-[#F27D26] font-mono text-xs font-semibold">
                    <Star className="w-3.5 h-3.5 fill-[#F27D26] text-[#F27D26]" />
                    {r.stars}
                  </span>
                </div>
                <p className="text-xs text-[#9499A5] leading-relaxed mb-4 line-clamp-3">{r.desc}</p>
              </div>

              <div className="flex justify-between items-center border-t border-[#2A2D35] pt-3 text-xs font-mono text-[#5C616D]">
                <span className="flex items-center gap-1 text-[#00ADD8]">
                  <Code className="w-3.5 h-3.5 text-[#00ADD8]" />
                  {r.lang}
                </span>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 hover:text-[#F27D26] transition-colors"
                >
                  GitHub <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
