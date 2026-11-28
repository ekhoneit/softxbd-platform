"use client";

import { useState } from "react";
import { Play, Video, Clock, Film, CheckCircle2 } from "lucide-react";
import tutorialsData from "@/data/tutorials.json";

function getYouTubeEmbedUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  // Already an embed URL
  if (trimmed.includes("youtube.com/embed/")) {
    return trimmed;
  }

  // Extract video ID from watch?v=, youtu.be/, or shorts/
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?rel=0`;
  }

  // Raw 11-char video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return `https://www.youtube.com/embed/${trimmed}?rel=0`;
  }

  return null;
}

export default function VideoTutorialsSection() {
  const [activeId, setActiveId] = useState(tutorialsData[0]?.id || "");
  const activeVideo =
    tutorialsData.find((t) => t.id === activeId) || tutorialsData[0];
  const embedUrl = getYouTubeEmbedUrl(activeVideo?.youtubeUrl);

  return (
    <section
      id="tutorials"
      className="py-16 sm:py-20 bg-white border-b border-slate-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider">
              <Video size={15} />
              VIDEO WALKTHROUGHS
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-1.5">
              How Our E-Commerce & Admin Panel Works
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Watch step-by-step YouTube tutorials covering storefront checkout,
            order & courier management, product creation, and profit-and-loss
            reporting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Main 16:9 YouTube Player */}
          <div className="lg:col-span-7 bg-slate-950 rounded-3xl overflow-hidden border border-slate-200 shadow-xl shadow-slate-900/10">
            <div className="relative aspect-video w-full bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                  <div className="w-16 h-16 rounded-2xl bg-blue-600/20 border border-blue-400/30 text-blue-400 flex items-center justify-center mb-4">
                    <Play size={28} className="ml-1" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-blue-600/20 border border-blue-400/30 text-blue-300 text-[11px] font-bold uppercase tracking-wider mb-2">
                    YouTube Tutorial Ready
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-white max-w-md">
                    {activeVideo?.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md">
                    Video is being uploaded to YouTube. Once live, it will play
                    directly here.
                  </p>
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 bg-white border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[11px] font-bold uppercase tracking-wider">
                  {activeVideo?.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <Clock size={13} />
                  {activeVideo?.duration}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {activeVideo?.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {activeVideo?.description}
              </p>
            </div>
          </div>

          {/* Right: Tutorial Playlist */}
          <div className="lg:col-span-5 space-y-3">
            {tutorialsData.map((item, idx) => {
              const isActive = item.id === activeVideo?.id;
              const hasVideo = Boolean(getYouTubeEmbedUrl(item.youtubeUrl));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    isActive
                      ? "bg-blue-50/90 border-blue-500 shadow-sm shadow-blue-600/10"
                      : "bg-slate-50/70 border-slate-200 hover:bg-white hover:border-blue-300"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-bold text-sm ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "bg-white border border-slate-200 text-slate-600"
                    }`}
                  >
                    {isActive ? <Play size={16} className="ml-0.5" /> : idx + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isActive ? "text-blue-700" : "text-slate-500"
                        }`}
                      >
                        {item.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                        {hasVideo ? (
                          <CheckCircle2 size={12} className="text-emerald-600" />
                        ) : (
                          <Film size={12} />
                        )}
                        {item.duration}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
