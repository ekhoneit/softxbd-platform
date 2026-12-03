"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import RichText from "./RichText";

function getYouTubeEmbedUrl(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.includes("youtube.com/embed/")) return trimmed;
  const match = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (match?.[1]) return `https://www.youtube.com/embed/${match[1]}?rel=0`;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return `https://www.youtube.com/embed/${trimmed}?rel=0`;
  return null;
}

const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

/** Tutorials come from the admin panel (Video tutorials). */
export default function VideoTutorialsSection({ tutorials = [] }) {
  const [activeId, setActiveId] = useState(tutorials[0]?.id);
  const activeVideo = tutorials.find((t) => t.id === activeId) || tutorials[0];
  if (!activeVideo) return null;
  const embedUrl = getYouTubeEmbedUrl(activeVideo.youtubeUrl);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      <div className="lg:col-span-8">
        <div className="relative aspect-video w-full bg-deep rounded-[6px] overflow-hidden border border-line">
          {embedUrl ? (
            <iframe
              key={activeVideo.id}
              src={embedUrl}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              className="w-full h-full border-0"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-start justify-end p-6 sm:p-10">
              <div aria-hidden="true" className="absolute inset-0 opacity-30 sx-grid [mask-image:radial-gradient(ellipse_at_30%_80%,black,transparent_70%)]" />
              <div className="relative w-12 h-12 rounded-full border border-white/30 text-white flex items-center justify-center mb-5">
                <Play size={20} className="ml-0.5" />
              </div>
              <p className="relative text-[14px] text-white/60 mb-1">ভিডিও শিগগিরই আসছে</p>
              <h3 className="relative text-[20px] sm:text-[24px] font-semibold text-white max-w-lg leading-snug">{activeVideo.title}</h3>
            </div>
          )}
        </div>
        <div className="pt-5">
          <p className="text-[14px] text-muted">
            {[activeVideo.category, activeVideo.duration].filter(Boolean).join("  ·  ")}
          </p>
          <RichText text={activeVideo.description} className="mt-2 text-[16px] text-ink/80 leading-relaxed max-w-2xl" />
        </div>
      </div>

      <ol className="lg:col-span-4 border-t border-line">
        {tutorials.map((item, idx) => {
          const isActive = item.id === activeVideo.id;
          return (
            <li key={item.id} className="border-b border-line">
              <button
                type="button"
                onClick={() => setActiveId(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={`w-full text-left py-4 pl-4 pr-2 flex gap-4 border-l-2 transition-colors cursor-pointer ${
                  isActive ? "border-brand bg-mist" : "border-transparent hover:bg-mist/60"
                }`}
              >
                <span className={`font-mono text-[13px] pt-1 ${isActive ? "text-brand font-semibold" : "text-muted"}`}>{bn(String(idx + 1).padStart(2, "0"))}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[16px] font-medium text-ink leading-snug">{item.title}</span>
                  <span className="block mt-1 text-[14px] text-muted">
                    {[item.category, item.duration].filter(Boolean).join(", ")}
                    {!getYouTubeEmbedUrl(item.youtubeUrl) && " · শিগগিরই"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
