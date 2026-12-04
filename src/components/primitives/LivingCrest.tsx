// src/components/primitives/LivingCrest.tsx
import React, { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "../../app/providers/SmoothScrollProvider";

const CREST_SRC = "/images/crest-hero.png";
const SIZE = 360;               // canvas display size (px, CSS)
const SAMPLE_STEP = 6;          // sampling grid step — lower = more particles / sharper / heavier
const PARTICLE_DENSITY = 0.85;  // 0–1 — fraction of sampled opaque pixels that become particles
const REVEAL_DELAY_MS = 2200;   // image overlay fades in after particles converge

interface ParticleSeed {
  targetX: number;
  targetY: number;
  color: string;
}

export const LivingCrest: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useMotionPreference();
  const [imageReady, setImageReady] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    canvas.style.width = `${SIZE}px`;
    canvas.style.height = `${SIZE}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    // ---- Reduced motion: no particles, just show the crest ----
    if (reducedMotion) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      setImageReady(true);
      return;
    }

    let animationFrameId = 0;
    let cancelled = false;

    // ---- Load & sample the crest image ----
    const img = new Image();
    img.crossOrigin = "anonymous";     // safe with same-origin; protects if moved to CDN
    img.src = CREST_SRC;

    img.onload = () => {
      if (cancelled || !canvasRef.current) return;

      // Offscreen canvas to read pixels at natural size
      const off = document.createElement("canvas");
      off.width = img.naturalWidth;
      off.height = img.naturalHeight;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;
      offCtx.drawImage(img, 0, 0);

      let imageData: ImageData;
      try {
        imageData = offCtx.getImageData(0, 0, off.width, off.height);
      } catch (err) {
        // Tainted canvas fallback — just show the image, no particles
        console.warn("LivingCrest: cannot sample pixels, falling back to static crest", err);
        setImageReady(true);
        return;
      }

      // ---- Map image coords → canvas coords ----
      // Contain: fit the whole crest inside SIZE×SIZE, centered.
      const scale = Math.min(SIZE / img.naturalWidth, SIZE / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (SIZE - drawW) / 2;
      const offsetY = (SIZE - drawH) / 2;

      // ---- Collect particle seeds from opaque pixels ----
      const seeds: ParticleSeed[] = [];
      for (let y = 0; y < img.naturalHeight; y += SAMPLE_STEP) {
        for (let x = 0; x < img.naturalWidth; x += SAMPLE_STEP) {
          const idx = (y * img.naturalWidth + x) * 4;
          const a = imageData.data[idx + 3];
          if (a < 128) continue;                            // skip transparent
          if (Math.random() > PARTICLE_DENSITY) continue;   // density throttle

          const targetX = offsetX + x * scale;
          const targetY = offsetY + y * scale;

          // Extract the pixel's own color — better than a uniform gold
          const r = imageData.data[idx];
          const g = imageData.data[idx + 1];
          const b = imageData.data[idx + 2];
          seeds.push({
            targetX,
            targetY,
            color: `rgb(${r},${g},${b})`,
          });
        }
      }

      // ---- Particle engine ----
      interface Particle {
        x: number; y: number;
        vx: number; vy: number;
        targetX: number; targetY: number;
        color: string;
      }

      const particles: Particle[] = seeds.map((s) => {
        // Start from a random point on a large ring around the canvas
        const angle = Math.random() * Math.PI * 2;
        const radius = SIZE * 0.9 + Math.random() * SIZE * 0.3;
        return {
          x: SIZE / 2 + Math.cos(angle) * radius,
          y: SIZE / 2 + Math.sin(angle) * radius,
          vx: 0,
          vy: 0,
          targetX: s.targetX,
          targetY: s.targetY,
          color: s.color,
        };
      });

      const update = (p: Particle) => {
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        p.vx += dx * 0.06;
        p.vy += dy * 0.06;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;
      };

      const draw = (p: Particle) => {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 1.6, 1.6);   // tiny square reads sharp & cheap
      };

      const render = () => {
        if (cancelled) return;
        ctx.clearRect(0, 0, SIZE, SIZE);
        for (const p of particles) {
          update(p);
          draw(p);
        }
        animationFrameId = requestAnimationFrame(render);
      };

      render();

      // Reveal the sharp crest after particles converge
      window.setTimeout(() => {
        if (!cancelled) setImageReady(true);
      }, REVEAL_DELAY_MS);
    };

    img.onerror = () => {
      // Image missing — do nothing, overlay crest still renders via the <img> below
      setImageReady(true);
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrameId);
    };
  }, [reducedMotion]);

  // ---- JSX ----
  // Canvas (particles) + sharp overlay <img> (fades in after particles converge).
  // In reduced-motion mode, canvas is hidden and the <img> is visible immediately.
  return (
    <div
      style={{
        position: "relative",
        width: `${SIZE}px`,
        height: `${SIZE}px`,
        margin: "0 auto",
        maxWidth: "100%",
      }}
    >
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        />
      )}

      <div
        aria-hidden={!reducedMotion && !imageReady}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: reducedMotion || imageReady ? 1 : 0,
          transition: reducedMotion ? "none" : "opacity 0.9s ease 0.2s",
          zIndex: 10,
        }}
      >
        <img
          src={CREST_SRC}
          alt="FC Royal crest"
          style={{
            maxWidth: "70%",
            maxHeight: "70%",
            objectFit: "contain",
            filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.6))",
          }}
        />
      </div>
    </div>
  );
};