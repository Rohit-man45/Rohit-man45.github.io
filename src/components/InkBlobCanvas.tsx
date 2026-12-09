"use client";

import React, { useEffect, useRef } from "react";

interface BlobDroplet {
  x: number;
  y: number;
  radius: number;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  phase: number;
}

export default function InkBlobCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    // Initial position centered behind head and shoulders
    let targetX = width * 0.5;
    let targetY = height * 0.56;
    let currentX = targetX;
    let currentY = targetY;

    // Controlled droplets orbiting close to the main body
    const droplets: BlobDroplet[] = [
      { x: currentX, y: currentY, radius: 14, orbitAngle: 0.8, orbitRadius: 110, orbitSpeed: 0.015, phase: 0 },
      { x: currentX, y: currentY, radius: 10, orbitAngle: 2.3, orbitRadius: 135, orbitSpeed: -0.018, phase: 1.2 },
      { x: currentX, y: currentY, radius: 16, orbitAngle: 3.6, orbitRadius: 120, orbitSpeed: 0.014, phase: 2.8 },
      { x: currentX, y: currentY, radius: 9, orbitAngle: 4.8, orbitRadius: 140, orbitSpeed: -0.016, phase: 4.1 },
      { x: currentX, y: currentY, radius: 12, orbitAngle: 5.9, orbitRadius: 115, orbitSpeed: 0.019, phase: 5.3 },
    ];

    // CACHED HEADLINE METRICS (Prevents layout thrashing on every frame)
    let cachedHeadlineText = "ROHIT KUMAR";
    let cachedTextX = width * 0.5;
    let cachedTextY = 120;
    let cachedFont = "900 140px Anton, sans-serif";

    const updateCachedMetrics = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;

      const headlineEl = document.getElementById("hero-headline");
      if (headlineEl) {
        cachedHeadlineText = headlineEl.textContent || "ROHIT KUMAR";
        const hRect = headlineEl.getBoundingClientRect();
        const cRect = canvas.getBoundingClientRect();
        cachedTextX = hRect.left + hRect.width / 2 - cRect.left;
        cachedTextY = hRect.top + hRect.height / 2 - cRect.top;

        const compStyle = window.getComputedStyle(headlineEl);
        cachedFont = `${compStyle.fontWeight} ${compStyle.fontSize} ${compStyle.fontFamily}`;
      }
    };

    // Calculate metrics once on mount and on window resize
    updateCachedMetrics();
    // Re-check after brief delay when custom fonts finish rendering
    const timer = setTimeout(updateCachedMetrics, 300);

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      // CLAMP targetY so blob NEVER floats above y = 140px (never covers the navbar)
      const rawY = e.clientY - rect.top;
      targetY = Math.max(height * 0.38, Math.min(height * 0.82, rawY));
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", updateCachedMetrics, { passive: true });

    let time = 0;

    const render = () => {
      time += 0.024;

      // Smooth fluid inertia with snappy damping
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;

      ctx.clearRect(0, 0, width, height);

      // Begin organic path
      ctx.save();
      ctx.beginPath();

      const numPoints = 48; // Highly optimized point count for 120fps
      const baseRadius = Math.min(width * 0.13, 165);

      for (let i = 0; i <= numPoints; i++) {
        const theta = (i / numPoints) * Math.PI * 2;
        const wave1 = Math.sin(theta * 3 + time * 1.8) * 24;
        const wave2 = Math.cos(theta * 5 - time * 2.2) * 14;
        const wave3 = Math.sin(theta * 7 + time * 0.9) * 10;
        const wave4 = Math.cos(theta * 2 + time * 1.2) * 18;

        const r = baseRadius + wave1 + wave2 + wave3 + wave4;
        const x = currentX + Math.cos(theta) * r;
        const y = currentY + Math.sin(theta) * r;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();

      // Add orbiting satellite droplets to path
      for (const d of droplets) {
        d.orbitAngle += d.orbitSpeed;
        const wobble = Math.sin(time * 2 + d.phase) * 12;
        const dist = d.orbitRadius + wobble;
        const targetDx = currentX + Math.cos(d.orbitAngle) * dist;
        const targetDy = currentY + Math.sin(d.orbitAngle) * dist;

        d.x += (targetDx - d.x) * 0.14;
        d.y += (targetDy - d.y) * 0.14;

        // Ensure droplet never floats above y = 100px
        d.y = Math.max(100, d.y);

        const dropR = d.radius + Math.sin(time * 3 + d.phase) * 2;
        ctx.moveTo(d.x + dropR, d.y);
        ctx.arc(d.x, d.y, Math.max(dropR, 4), 0, Math.PI * 2);
      }

      // 1. Fill solid organic black blob
      ctx.fillStyle = "#0A0A0A";
      ctx.fill();

      // 2. Inverted White Text Effect: Clip to exact blob and render white headline
      // (Uses pre-cached font and coordinates — ZERO DOM REFLOW!)
      ctx.save();
      ctx.clip(); // Restricts drawing to only the interior of the blob and droplets

      ctx.font = cachedFont;
      ctx.fillStyle = "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cachedHeadlineText, cachedTextX, cachedTextY);

      ctx.restore();
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", updateCachedMetrics);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-12 h-full w-full will-change-transform"
    />
  );
}
