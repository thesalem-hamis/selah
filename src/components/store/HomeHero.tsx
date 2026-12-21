import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChromeOrnament } from "./ChromeOrnament";
import "@/styles/hero.css";

// `focus` keeps the face and T-shirt print in frame when the photo is cropped.
const slides = [
  { src: "/selah10.png", focus: { mobile: "50% 40%", desktop: "50% 39%" } },
  { src: "/selah11.png", focus: { mobile: "50% 50%", desktop: "50% 25%" } },
  { src: "/selah12.png", focus: { mobile: "46% 50%", desktop: "50% 40%" } },
];

// Runs a task once the browser is idle, so extra photos never compete with the first one.
function whenIdle(callback: () => void) {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: 2500 });
    return () => window.cancelIdleCallback(id);
  }
  // Safari has no requestIdleCallback.
  const id = window.setTimeout(callback, 1200);
  return () => window.clearTimeout(id);
}

export function HomeHero() {
  const [active, setActive] = useState(0);
  // Only the first photo is requested on page load. The others get a src
  // when they become active, or when they are the next one in line.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]));
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const step = (direction: 1 | -1) =>
    setActive((current) => (current + direction + slides.length) % slides.length);

  // Depends on `active`, so a swipe or tap restarts the 7 second timer.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timeout = window.setTimeout(() => step(1), 7000);
    return () => window.clearTimeout(timeout);
  }, [active]);

  // Load the visible photo right away, then quietly preload the next one when idle.
  useEffect(() => {
    const next = (active + 1) % slides.length;
    setLoaded((prev) => (prev.has(active) ? prev : new Set(prev).add(active)));
    return whenIdle(() =>
      setLoaded((prev) => (prev.has(next) ? prev : new Set(prev).add(next))),
    );
  }, [active]);

  return (
    <section
      className="selah-hero"
      aria-label="Selah lookbook"
      onTouchStart={(event) => {
        const touch = event.touches[0];
        const onControl = (event.target as HTMLElement).closest("a, button");
        touchStart.current =
          touch && event.touches.length === 1 && !onControl
            ? { x: touch.clientX, y: touch.clientY }
            : null;
      }}
      onTouchCancel={() => (touchStart.current = null)}
      onTouchEnd={(event) => {
        const start = touchStart.current;
        const touch = event.changedTouches[0];
        touchStart.current = null;
        if (!start || !touch) return;
        const deltaX = touch.clientX - start.x;
        const deltaY = touch.clientY - start.y;
        if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
        step(deltaX < 0 ? 1 : -1);
      }}
    >
      {slides.map((slide, index) => (
        <img
          key={slide.src}
          src={loaded.has(index) ? slide.src : undefined}
          alt=""
          className={`selah-hero__image${index === active ? " is-active" : ""}`}
          style={
            {
              "--focus-mobile": slide.focus.mobile,
              "--focus-desktop": slide.focus.desktop,
            } as React.CSSProperties
          }
          loading={index === 0 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "low"}
          decoding="async"
        />
      ))}
      <div className="selah-hero__shade" />

      <div className="selah-hero__copy">
        <Link to="/shop" className="home-metal-button">
          shop Selah
          <ChromeOrnament
            variant="star"
            className="chrome-button-mark chrome-button-mark--top-right"
          />
        </Link>
      </div>

      <div className="selah-hero__dots" role="group" aria-label="Choose a photo">
        {slides.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            aria-label={`Show photo ${index + 1}`}
            aria-current={index === active}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
    </section>
  );
}