"use client";

import React from "react";
import { portfolioData } from "@/data/portfolio";

export default function About() {
  const { about } = portfolioData;

  return (
    <section
      id="about"
      className="relative w-full bg-[#F4F3EE] py-24 md:py-36 px-6 sm:px-10 md:px-16 border-t border-black/10 select-none overflow-hidden"
    >
      <div className="noise-overlay absolute inset-0 z-0 pointer-events-none opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Eyebrow */}
        <div className="flex items-center gap-2 mb-8">
          <span className="h-2.5 w-2.5 rounded-full bg-[#991B1B]" />
          <span className="font-mono text-xs uppercase tracking-widest text-[#0A0A0A]/70 font-semibold">
            {about.eyebrow}
          </span>
        </div>

        {/* Headline */}
        <h2 className="font-display font-black text-3xl sm:text-5xl md:text-6xl lg:text-7xl uppercase tracking-tight text-[#0A0A0A] leading-[0.98] max-w-5xl mb-12">
          {about.headline}
        </h2>

        {/* Two-Column Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-16 items-start mb-16">
          <div className="md:col-span-6 space-y-6 text-sm sm:text-base md:text-lg text-neutral-800 font-sans leading-relaxed">
            {about.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* Stats Grid */}
          <div className="md:col-span-6 grid grid-cols-2 gap-4">
            {about.stats.map((stat, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-black/10 bg-white/60 backdrop-blur-sm p-6 shadow-sm"
              >
                <div className="font-display font-black text-3xl sm:text-4xl text-[#0A0A0A] tracking-tight">
                  {stat.value}
                </div>
                <div className="mt-2 text-xs font-mono uppercase tracking-wider text-neutral-600 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
