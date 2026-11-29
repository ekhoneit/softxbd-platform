"use client";

import { useState } from "react";
import { Play } from "lucide-react";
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
    <section id="tutorials" className="py-20 sm:py-28 bg-white border-t border-line">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 mb-12">
          <h2 className="lg:col-span-6 text-[30px] sm:text-[38px] leading-[1.15] font-semibold tracking-[-0.02em] text-ink">
            See how the store and admin panel work
          </h2>
          <p className="lg:col-span-5 lg:col-start-8 text-base text-muted leading-relaxed self-end">
            Short walkthroughs of checkout, order and courier handling, product
            uploads, and profit and loss reporting.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-8">
            <div className="relative aspect-video w-full bg-ink rounded-[6px] overflow-hidden">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-start justify-end p-6 sm:p-10">
                  <div className="w-12 h-12 rounded-full border border-white/30 text-white flex items-center justify-center mb-5">
                    <Play size={20} className="ml-0.5" />
                  </div>
                  <p className="text-sm text-white/60 mb-1">Video coming soon</p>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white max-w-lg leading-snug">
                    {activeVideo?.title}
                  </h3>
                </div>
              )}
            </div>
            <div className="pt-5">
              <p className="text-sm text-muted">
                {activeVideo?.category} <span className="mx-1.5 text-line">|</span> {activeVideo?.duration}
              </p>
              <p className="mt-2 text-base text-ink/80 leading-relaxed max-w-2xl">
                {activeVideo?.description}
              </p>
            </div>
          </div>

          <ol className="lg:col-span-4 border-t border-line">
            {tutorialsData.map((item, idx) => {
              const isActive = item.id === activeVideo?.id;
              return (
                <li key={item.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`w-full text-left py-4 pl-4 pr-2 flex gap-4 border-l-2 transition-colors cursor-pointer ${
                      isActive
                        ? "border-brand bg-mist"
                        : "border-transparent hover:bg-mist/60"
                    }`}
                  >
                    <span
                      className={`text-sm tabular-nums pt-0.5 ${
                        isActive ? "text-brand font-semibold" : "text-muted"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[15px] font-medium text-ink leading-snug">
                        {item.title}
                      </span>
                      <span className="block mt-1 text-sm text-muted">
                        {item.category}, {item.duration}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
