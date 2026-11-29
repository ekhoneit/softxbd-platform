"use client";

import { useEffect, useRef, useState } from "react";

const BASE_WIDTH = 1440;
const BASE_HEIGHT = 860;

/**
 * Read-only live preview of a site, rendered at desktop width and scaled down.
 * Visitors can scroll inside it, but clicks, typing and focus are blocked by a
 * transparent overlay.
 *
 * - Default: the iframe is rendered at `pageHeight` so the whole page is laid
 *   out, and the outer box scrolls over it. Works for any site.
 * - `remoteScroll`: the iframe keeps a normal viewport and wheel / touch
 *   scrolling is sent to the page via postMessage. The page must listen for
 *   `softx-preview-scroll` messages (see voltgear-admin PreviewBridge). Use
 *   this for apps whose layout depends on the viewport height.
 */
export default function LivePreviewFrame({
  src,
  title,
  remoteScroll = false,
  pageHeight = 9600,
}) {
  const boxRef = useRef(null);
  const frameRef = useRef(null);
  const shieldRef = useRef(null);
  const scaleRef = useRef(0.5);
  const [scale, setScale] = useState(0.5);
  scaleRef.current = scale;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / BASE_WIDTH);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Remote scroll: forward wheel / touch to the iframe page.
  useEffect(() => {
    const shield = shieldRef.current;
    if (!remoteScroll || !shield) return;

    let origin;
    try {
      origin = new URL(src, window.location.href).origin;
    } catch {
      return;
    }

    // Last scroll state reported by the page, so the host page can take over
    // scrolling once the preview reaches its top or bottom.
    const state = { atTop: true, atBottom: false };
    const onState = (e) => {
      if (e.origin !== origin) return;
      if (e.data?.type === "softx-preview-scroll-state") {
        state.atTop = !!e.data.atTop;
        state.atBottom = !!e.data.atBottom;
      }
    };
    window.addEventListener("message", onState);

    const send = (clientX, clientY, deltaY) => {
      const frame = frameRef.current;
      if (!frame?.contentWindow) return false;
      const atEdge =
        (deltaY < 0 && state.atTop) || (deltaY > 0 && state.atBottom);
      const s = scaleRef.current;
      const rect = frame.getBoundingClientRect();
      frame.contentWindow.postMessage(
        {
          type: "softx-preview-scroll",
          x: (clientX - rect.left) / s,
          y: (clientY - rect.top) / s,
          deltaY: deltaY / s,
        },
        origin
      );
      return !atEdge;
    };

    let touchY = null;
    const onWheel = (e) => {
      if (send(e.clientX, e.clientY, e.deltaY)) e.preventDefault();
    };
    const onTouchStart = (e) => {
      touchY = e.touches[0].clientY;
    };
    const onTouchMove = (e) => {
      if (touchY == null) return;
      const t = e.touches[0];
      if (send(t.clientX, t.clientY, touchY - t.clientY)) e.preventDefault();
      touchY = t.clientY;
    };
    const onTouchEnd = () => {
      touchY = null;
    };

    shield.addEventListener("wheel", onWheel, { passive: false });
    shield.addEventListener("touchstart", onTouchStart, { passive: true });
    shield.addEventListener("touchmove", onTouchMove, { passive: false });
    shield.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("message", onState);
      shield.removeEventListener("wheel", onWheel);
      shield.removeEventListener("touchstart", onTouchStart);
      shield.removeEventListener("touchmove", onTouchMove);
      shield.removeEventListener("touchend", onTouchEnd);
    };
  }, [remoteScroll, src]);

  const frameHeight = remoteScroll ? BASE_HEIGHT : pageHeight;

  return (
    <div
      ref={boxRef}
      className={`relative w-full bg-mist ${
        remoteScroll ? "overflow-hidden" : "overflow-y-auto overflow-x-hidden"
      }`}
      style={{ aspectRatio: `${BASE_WIDTH} / ${BASE_HEIGHT}` }}
    >
      <div className="relative" style={{ height: frameHeight * scale }}>
        <iframe
          ref={frameRef}
          src={src}
          title={title}
          loading="lazy"
          tabIndex={-1}
          inert
          className="absolute top-0 left-0 border-0 select-none origin-top-left"
          style={{
            width: BASE_WIDTH,
            height: frameHeight,
            transform: `scale(${scale})`,
          }}
        />
        {/* Transparent shield: blocks clicks, lets the preview scroll. */}
        <div
          ref={shieldRef}
          aria-hidden="true"
          className="absolute inset-0 cursor-default"
          onClick={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
    </div>
  );
}
