import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "../../../lib/animation/gsap";
import { getHistory } from "../../../lib/data";
import type { HistoryEvent } from "../../../lib/data/types";
import { TimelineCard } from "./TimelineCard";

const FALLBACK_EVENTS: HistoryEvent[] = [
  { year: 1902, title: "The Club is Founded", description: "A group of local players formalise the club in a small town hall.", type: "milestone" },
  { year: 1921, title: "First League Title", description: "A dominant season ends with the club's first championship.", type: "trophy" },
  { year: 1938, title: "New Stadium Opens", description: "The club moves to a purpose-built 40,000-seat home.", type: "stadium" },
  { year: 1955, title: "Record Unbeaten Run", description: "An astonishing 31-game unbeaten streak etches the club into the record books.", type: "record" },
  { year: 1970, title: "Continental Glory", description: "The club lifts its first continental trophy after a dramatic final.", type: "trophy" },
  { year: 1989, title: "Academy Founded", description: "The youth academy opens, shaping the club's future for decades.", type: "milestone" },
  { year: 2003, title: "Centenary Double", description: "The club celebrates 100 years with a league and cup double.", type: "trophy" },
  { year: 2020, title: "Global Era Begins", description: "A new training ground and global partnership redefine the club's reach.", type: "milestone" },
];

export const HorizontalTimeline: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [events, setEvents] = useState<HistoryEvent[]>(FALLBACK_EVENTS);

  // Fetch real history; keep fallback if empty
  useEffect(() => {
    let cancelled = false;
    getHistory()
      .then((data) => {
        if (cancelled) return;
        if (data.length >= 2) setEvents(data);
      })
      .catch((err) => console.error("HorizontalTimeline:", err));
    return () => { cancelled = true; };
  }, []);

  // Mobile / reduced-motion detection
  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setIsMobile(mqMobile.matches);
      setReduceMotion(mqMotion.matches);
    };
    sync();
    mqMobile.addEventListener("change", sync);
    mqMotion.addEventListener("change", sync);
    return () => {
      mqMobile.removeEventListener("change", sync);
      mqMotion.removeEventListener("change", sync);
    };
  }, []);

  // GSAP horizontal pin — desktop + motion allowed only
  useEffect(() => {
    if (isMobile || reduceMotion) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const ctx = gsap.context(() => {
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      if (getDistance() === 0) return;

      gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${getDistance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    }, section);

    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 200);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      window.clearTimeout(t);
      ctx.revert();
    };
  }, [isMobile, reduceMotion, events]);

  // ============ MOBILE / REDUCED MOTION FALLBACK ============
  if (isMobile || reduceMotion) {
    return (
      <section style={{ padding: "5rem 1.5rem" }}>
        <header style={{ marginBottom: "2.5rem" }}>
          <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--gold)", fontSize: "0.8rem", marginBottom: "0.5rem" }}>
            Timeline
          </p>
          <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "clamp(2rem, 7vw, 3rem)", lineHeight: 0.95 }}>
            Through the years
          </h2>
        </header>
        <div style={{ display: "grid", gap: "1.25rem" }}>
          {events.map((e) => (
            <TimelineCard key={`${e.year}-${e.title}`} event={e} />
          ))}
        </div>
      </section>
    );
  }

  // ============ DESKTOP PINNED HORIZONTAL ============
  return (
    <section
      ref={sectionRef}
      style={{
        position: "relative",
        height: "100vh",
        overflow: "hidden",
        borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
        display: "flex",
        alignItems: "center",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          height: "1px",
          background: "linear-gradient(90deg, transparent 0%, rgba(212,175,55,0.35) 20%, rgba(212,175,55,0.55) 50%, rgba(212,175,55,0.35) 80%, transparent 100%)",
          zIndex: 0,
        }}
      />

      <div style={{ position: "absolute", top: "2rem", left: "2.5rem", zIndex: 2, pointerEvents: "none" }}>
        <p style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", letterSpacing: "0.3em", color: "var(--gold)", fontSize: "0.75rem", marginBottom: "0.4rem" }}>
          Timeline
        </p>
        <h2 style={{ fontFamily: "var(--font-heading)", textTransform: "uppercase", fontSize: "1.4rem", letterSpacing: "0.02em", color: "rgba(255,255,255,0.7)" }}>
          Through the years
        </h2>
      </div>

      <div
        ref={trackRef}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "3rem",
          padding: "0 4rem",
          willChange: "transform",
          flexShrink: 0,
        }}
      >
        <div aria-hidden="true" style={{ width: "8vw", flexShrink: 0 }} />
        {events.map((e) => (
          <TimelineCard key={`${e.year}-${e.title}`} event={e} />
        ))}
        <div aria-hidden="true" style={{ width: "12vw", flexShrink: 0 }} />
      </div>
    </section>
  );
};