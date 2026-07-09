import React, { useState } from "react";
import { DOCS, DOC_GROUPS } from "../data/docs";
import { BookOpen, Terminal } from "lucide-react";

export default function DocViewer() {
  const [selectedId, setSelectedId] = useState<string>(DOCS[0].id);

  const selectedDoc = DOCS.find((d) => d.id === selectedId) || DOCS[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-0 border border-[#2A2D35] rounded overflow-hidden bg-[#16191F] min-h-[580px]">
      {/* Sidebar Navigation */}
      <div className="md:col-span-1 bg-[#0F1115] border-r border-[#2A2D35] py-4">
        <div className="px-4 pb-3 mb-3 border-b border-[#2A2D35] flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#F27D26]" />
          <span className="font-mono text-xs font-extrabold text-white uppercase">technical docs</span>
        </div>
        <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible gap-1 md:gap-0 px-2 md:px-0">
          {DOC_GROUPS.map((group) => {
            const groupDocs = DOCS.filter((d) => d.group === group);
            return (
              <div key={group} className="flex-shrink-0 md:flex-shrink md:mb-4">
                <span className="hidden md:block px-4 py-1 font-mono text-[10px] font-bold text-[#5C616D] tracking-wider uppercase">
                  {group}
                </span>
                {groupDocs.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedId(doc.id)}
                    className={`w-full text-left px-4 py-2 font-mono text-xs transition-all border-l-2 ${
                      selectedId === doc.id
                        ? "bg-[#16191F] text-white font-bold border-l-[#F27D26]"
                        : "text-[#9499A5] border-l-transparent hover:text-white hover:bg-[#1C2128]"
                    }`}
                  >
                    {doc.title}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Article Content Area */}
      <div className="md:col-span-3 p-6 md:p-8 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-[10px] font-bold tracking-widest text-[#F27D26] uppercase bg-[#1C2128] border border-[#2A2D35] py-0.5 px-2 rounded">
              {selectedDoc.group} reference
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-mono font-bold text-white mb-4">
            {selectedDoc.title}
          </h2>

          {/* Embedded Code Snippet (Simulating MDX) */}
          <div className="bg-[#0D0D0D] rounded border border-[#2A2D35] overflow-hidden mb-6 shadow-sm">
            <div className="bg-[#16191F] px-4 py-2 border-b border-[#2A2D35] flex items-center justify-between">
              <span className="font-mono text-xs text-[#9499A5] flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#F27D26]" />
                interactive_example
              </span>
              <span className="font-mono text-[10px] text-[#5C616D]">editable</span>
            </div>
            <pre className="p-4 overflow-x-auto font-mono text-xs text-[#D4D4D4] leading-relaxed">
              <code>{selectedDoc.snippet}</code>
            </pre>
          </div>

          <div
            className="text-sm text-[#9499A5] space-y-4 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: selectedDoc.body }}
          />
        </div>

        <div className="border-t border-[#2A2D35] pt-4 mt-8 flex justify-between items-center text-xs font-mono text-[#5C616D]">
          <span>Format: MDX / Component Doc</span>
          <span>Last modified: 2026-07-09</span>
        </div>
      </div>
    </div>
  );
}
