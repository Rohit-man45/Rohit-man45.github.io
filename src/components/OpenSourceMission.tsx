"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Sparkles, Terminal, Award, Network, Cpu } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

export default function OpenSourceMission() {
  const { openSource } = portfolioData;
  const marqueeRef = useRef<HTMLDivElement>(null);

  // Gallery cards with tech/lab themes
  const cards = [
    {
      title: "NeurIPS Systems Workshop",
      subtitle: "Speculative Decoding Presentation",
      tag: "Conference 2025",
      icon: Cpu,
      gradient: "from-neutral-900 to-neutral-800",
      accent: "#38bdf8",
    },
    {
      title: "SF Frontier AI Hackathon",
      subtitle: "Grand Prize Demo Presentation",
      tag: "Winner 2024",
      icon: Award,
      gradient: "from-stone-900 to-stone-800",
      accent: "#f59e0b",
    },
    {
      title: "H100 Distributed Compute Lab",
      subtitle: "Multi-Node Tensor Benchmark",
      tag: "Systems Research",
      icon: Network,
      gradient: "from-zinc-900 to-neutral-900",
      accent: "#ef4444",
    },
    {
      title: "OpenAgent SF Core Sprint",
      subtitle: "12 Maintainers Working Session",
      tag: "Open Source",
      icon: Terminal,
      gradient: "from-neutral-950 to-stone-900",
      accent: "#10b981",
    },
    {
      title: "AI Infrastructure Keynote",
      subtitle: "Autonomous Swarms at Scale",
      tag: "Keynote 2024",
      icon: Sparkles,
      gradient: "from-neutral-900 to-zinc-800",
      accent: "#c084fc",
    },
  ];

  // Duplicate for seamless infinite marquee loop
  const duplicatedCards = [...cards, ...cards];

  return (
    <section
      id="mission"
      className="relative w-full bg-[#F4F3EE] py-20 md:py-28 select-none overflow-hidden"
    >
      {/* Noise Grain Texture Overlay */}
      <div className="noise-overlay absolute inset-0 z-0 pointer-events-none opacity-30" />

      {/* TOP STRIP: Continuous Horizontal Photo / Card Gallery Strip */}
      <div className="relative z-10 w-full overflow-hidden mb-16 md:mb-24">
        <div
          ref={marqueeRef}
          className="flex gap-4 md:gap-6 animate-marquee w-max cursor-grab active:cursor-grabbing pl-6"
        >
          {duplicatedCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className={`relative w-[280px] sm:w-[340px] md:w-[400px] aspect-[4/3] rounded-lg overflow-hidden p-6 flex flex-col justify-between border border-black/10 bg-gradient-to-br ${card.gradient} text-white shadow-lg transition-transform duration-300 hover:-translate-y-1`}
              >
                {/* Tech Grid Background Pattern */}
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />

                {/* Card Header */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-white/10 backdrop-blur-md border border-white/10 text-white/90">
                    {card.tag}
                  </span>
                  <div
                    className="p-2 rounded-full bg-white/5 border border-white/10"
                    style={{ color: card.accent }}
                  >
                    <Icon size={16} />
                  </div>
                </div>

                {/* Card Title & Subtitle */}
                <div className="relative z-10">
                  <h4 className="font-display font-extrabold text-lg sm:text-xl md:text-2xl uppercase tracking-tight text-white">
                    {card.title}
                  </h4>
                  <p className="mt-1 text-xs sm:text-sm text-neutral-300 font-sans font-medium">
                    {card.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ROTATING CIRCULAR EMBLEM (Overlapping Gallery and Editorial Text) */}
      <div className="absolute right-6 sm:right-12 md:right-24 top-[240px] sm:top-[260px] md:top-[280px] z-30 pointer-events-none w-36 h-36 sm:w-48 sm:h-48 md:w-60 md:h-60">
        <div className="relative w-full h-full animate-[spin_24s_linear_infinite]">
          {/* Circular Badge SVG with Text on Path */}
          <svg
            className="w-full h-full drop-shadow-2xl"
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Dark Circle Background */}
            <circle cx="100" cy="100" r="94" fill="#0A0A0A" />

            {/* Circular Path for Text */}
            <defs>
              <path
                id="textPath"
                d="M 100, 100 m -72, 0 a 72,72 0 1,1 144,0 a 72,72 0 1,1 -144,0"
              />
            </defs>

            {/* Curved All-Caps Text */}
            <text
              fill="#FFFFFF"
              fontSize="9.5"
              fontFamily="var(--font-anton), sans-serif"
              letterSpacing="3.5"
              fontWeight="bold"
            >
              <textPath href="#textPath" startOffset="0%">
                {openSource.stampText}
              </textPath>
            </text>

            {/* Center Geometric Neural Node Icon */}
            <g transform="translate(68, 68) scale(0.64)">
              <circle cx="50" cy="50" r="38" stroke="rgba(255,255,255,0.2)" strokeWidth="2" fill="none" />
              <circle cx="50" cy="50" r="22" stroke="#991B1B" strokeWidth="2.5" fill="none" />
              <circle cx="50" cy="50" r="7" fill="#FFFFFF" />
              {/* Radial Connected Node Spokes */}
              <line x1="50" y1="12" x2="50" y2="28" stroke="#FFFFFF" strokeWidth="2" />
              <line x1="50" y1="72" x2="50" y2="88" stroke="#FFFFFF" strokeWidth="2" />
              <line x1="12" y1="50" x2="28" y2="50" stroke="#FFFFFF" strokeWidth="2" />
              <line x1="72" y1="50" x2="88" y2="50" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="50" cy="12" r="4" fill="#991B1B" />
              <circle cx="50" cy="88" r="4" fill="#991B1B" />
              <circle cx="12" cy="50" r="4" fill="#991B1B" />
              <circle cx="88" cy="50" r="4" fill="#991B1B" />
            </g>
          </svg>
        </div>
      </div>

      {/* EDITORIAL STATEMENT WITH THREE-TONE CONTRAST */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 sm:px-10 md:px-12">
        {/* Eyebrow Label with Crimson Red Dot */}
        <div className="flex items-center gap-2 mb-6 sm:mb-8">
          <span className="h-2.5 w-2.5 rounded-full bg-[#991B1B]" />
          <span className="font-mono text-xs uppercase tracking-widest text-[#0A0A0A]/70 font-semibold">
            {openSource.eyebrow}
          </span>
        </div>

        {/* Massive Three-Tone Contrast Headline Statement */}
        <div className="max-w-4xl">
          <h2 className="font-display font-black text-2xl sm:text-4xl md:text-5xl lg:text-6xl uppercase tracking-tight leading-[1.08] select-none">
            {/* Tone 1: Solid Dark Primary */}
            <span className="text-[#0A0A0A]">
              {openSource.statementPart1}
            </span>
            {/* Tone 2: Signature Crimson Red Highlight */}
            <span className="text-[#991B1B]">
              {openSource.highlightPart}
            </span>
            {/* Tone 3: Muted Grey Contrast Text */}
            <span className="text-[#9E9B94] transition-colors duration-500 hover:text-[#0A0A0A]">
              {openSource.statementPart2}
            </span>
          </h2>
        </div>

        {/* Bottom-Right CTA Pill Button */}
        <div className="mt-12 md:mt-16 flex items-center justify-end">
          <a
            href={openSource.ctaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 rounded-full bg-[#991B1B] px-8 py-4 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-xl transition-all duration-300 hover:bg-[#b91c1c] hover:shadow-2xl hover:scale-105 active:scale-95"
          >
            <span>{openSource.ctaText}</span>
            <ArrowUpRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
