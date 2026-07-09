import React, { useState, useEffect } from "react";
import { NewsItem } from "../types";
import { ExternalLink, RefreshCw, Rss } from "lucide-react";

export default function NewsFeed() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/news");
      if (!res.ok) {
        throw new Error("Failed to load developer news from server.");
      }
      const data = await res.json();
      setNews(data);
    } catch (err: any) {
      console.error(err);
      setError("Unable to sync live feed. Displaying cached reference feeds.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const filteredNews = filter === "all" ? news : news.filter((item) => item.tag.toLowerCase() === filter);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div>
          <p className="font-mono text-xs font-bold tracking-widest text-[#F27D26] uppercase">// systems dev news</p>
          <h2 className="text-2xl font-mono font-bold text-white mt-1">daily.dev Curated Pulse</h2>
        </div>
        <button
          onClick={fetchNews}
          id="refresh-news-btn"
          className="flex items-center gap-2 font-mono text-xs font-semibold px-4 py-2 bg-[#1C2128] hover:bg-[#2A2D35] text-[#9499A5] hover:text-white border border-[#2A2D35] rounded transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          sync feed
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 mb-6 flex-wrap" id="news-filters">
        {["all", "python", "go", "rust", "cpp", "shell", "systems"].map((tag) => (
          <button
            key={tag}
            onClick={() => setFilter(tag)}
            className={`font-mono text-xs font-semibold px-4 py-1.5 rounded border transition-all ${
              filter === tag
                ? "bg-[#F27D26] text-black border-[#F27D26]"
                : "bg-[#1C2128] text-[#9499A5] border-[#2A2D35] hover:bg-[#2A2D35] hover:text-white"
            }`}
          >
            {tag === "all" ? "All Topics" : tag}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] font-mono text-xs rounded p-3.5 mb-6 flex items-center gap-2">
          <span>⚠️ {error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 4].map((id) => (
            <div key={id} className="bg-[#16191F] border border-[#2A2D35] rounded p-5 animate-pulse">
              <div className="h-4 bg-[#1C2128] rounded w-1/4 mb-3" />
              <div className="h-6 bg-[#1C2128] rounded w-3/4 mb-2" />
              <div className="h-4 bg-[#1C2128] rounded w-5/6 mb-4" />
              <div className="h-3 bg-[#1C2128] rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : filteredNews.length === 0 ? (
        <div className="bg-[#16191F] border border-[#2A2D35] rounded py-12 px-6 text-center">
          <Rss className="w-8 h-8 text-[#5C616D] mx-auto mb-3" />
          <p className="font-mono text-sm text-[#9499A5]">No recent feed items found for "{filter}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="news-grid">
          {filteredNews.map((item) => (
            <div
              key={item.id}
              className="bg-[#16191F] border border-[#2A2D35] hover:border-[#F27D26] rounded p-5 flex flex-col justify-between transition-all group"
            >
              <div>
                <div className="flex justify-between items-center text-xs font-mono text-[#5C616D] mb-3">
                  <span className="font-bold text-[#F27D26] uppercase bg-[#1C2128] border border-[#2A2D35] py-0.5 px-2.5 rounded">
                    {item.tag}
                  </span>
                  <span>{item.time}</span>
                </div>
                <h3 className="text-[15px] font-mono font-bold text-white leading-snug group-hover:text-[#F27D26] transition-colors mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#9499A5] line-clamp-3 mb-4">{item.summary}</p>
              </div>
              <div className="flex justify-between items-center border-t border-[#2A2D35] pt-3 mt-2 text-xs font-mono text-[#5C616D]">
                <span>via {item.src}</span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 hover:text-[#F27D26] transition-colors"
                >
                  Read Source <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
