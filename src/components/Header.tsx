import React from "react";
import { Globe, Github } from "lucide-react";

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string) => void;
  streak: number;
  xp: number;
  ghUser: string | null;
  onToggleGithub: () => void;
}

export default function Header({
  currentView,
  onNavigate,
  streak,
  xp,
  ghUser,
  onToggleGithub,
}: HeaderProps) {
  return (
    <header className="border-b border-[#2A2D35] shrink-0">
      {/* Upper Technical Status Bar */}
      <div className="bg-[#16191F] text-[#9499A5] font-mono text-xs py-2 px-6 border-b border-[#2A2D35]">
        <div className="max-w-[1180px] mx-auto flex justify-between items-center flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <span className="text-[#F27D26] font-bold">forge_lang // live_prototype_v1.0</span>
            <span className="text-[#2A2D35]">|</span>
            <span className="flex items-center gap-1.5 text-[#E0E0E0]">
              <Globe className="w-3.5 h-3.5 text-[#00ADD8]" />
              api: online
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[#F27D26] font-semibold">🔥 STREAK {streak}d</span>
            <span className="text-[#2A2D35]">|</span>
            <span className="text-[#00ADD8] font-semibold">✨ {xp} XP</span>
            <span className="text-[#5C616D] hidden sm:inline">host: cloud-run-isolated</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="bg-[#16191F] py-3.5 px-6">
        <div className="max-w-[1180px] mx-auto flex justify-between items-center flex-wrap gap-4">
          {/* Logo with Square F */}
          <a
            href="#home"
            id="logo-brand"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("home");
            }}
            className="flex items-center gap-2.5 text-lg font-sans font-bold text-white tracking-tight hover:opacity-90 transition-opacity"
          >
            <div className="w-8 h-8 bg-[#F27D26] rounded flex items-center justify-center font-bold text-black text-xl">
              F
            </div>
            <span className="tracking-tight">ForgeLang</span>
          </a>

          {/* Navigation Tabs */}
          <nav className="flex gap-2" id="nav-tabs">
            {(["home", "courses", "docs", "news", "trending"] as const).map((view) => (
              <button
                key={view}
                id={`tab-${view}`}
                onClick={() => onNavigate(view)}
                className={`font-mono text-xs font-semibold px-4 py-2 transition-all relative ${
                  currentView === view
                    ? "text-white border-b-2 border-[#F27D26] pb-2 mt-2"
                    : "text-[#9499A5] hover:text-white pb-2 mt-2"
                }`}
              >
                {view}
              </button>
            ))}
          </nav>

          {/* GitHub Action styled like the orange run button */}
          <button
            id="github-sync-btn"
            onClick={onToggleGithub}
            className={`flex items-center gap-2 font-mono text-xs font-bold py-2 px-4 rounded transition-all border ${
              ghUser
                ? "bg-[#1C2128] text-[#1FAA59] border-[#2A2D35] hover:bg-[#2A2D35]"
                : "bg-[#F27D26] text-black border-[#F27D26] hover:bg-[#FF8D3B] shadow-lg shadow-orange-950/20"
            }`}
          >
            <Github className="w-4 h-4" />
            {ghUser ? `github: @${ghUser} ✓` : "connect github"}
          </button>
        </div>
      </div>
    </header>
  );
}
