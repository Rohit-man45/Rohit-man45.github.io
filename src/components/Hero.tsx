"use client";

import React from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import InkBlobCanvas from "./InkBlobCanvas";
import { portfolioData } from "@/data/portfolio";

export default function Hero() {
  const { hero } = portfolioData;

  const scrollToProjects = () => {
    const el = document.getElementById("projects");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative h-screen min-h-[720px] w-full overflow-hidden bg-[#F4F3EE] select-none flex flex-col justify-between pt-20 pb-8"
    >
      {/* Noise Grain Texture Overlay */}
      <div className="noise-overlay absolute inset-0 z-0 pointer-events-none opacity-40" />

      {/* Signature Reactive Ink Blob Simulation with Inverted Text Clip (z-index 12) */}
      <InkBlobCanvas />

      {/* Upper Main Headline & Overlapping Cursive Script Tagline (z-index 10) */}
      <div className="relative z-10 w-full px-4 md:px-8 pt-4 md:pt-6">
        <div className="relative mx-auto max-w-[1920px]">
          {/* Base Jet-Black Headline */}
          <h1
            id="hero-headline"
            className="whitespace-nowrap font-display font-black text-center text-[#0A0A0A] text-[11.8vw] sm:text-[12.6vw] lg:text-[13.2vw] leading-[0.84] tracking-[-0.03em] uppercase select-none"
          >
            {hero.name}
          </h1>

          {/* Delicate Cursive Script Tagline Kissing and Overlapping the Bottom-Right of KUMAR */}
          <div className="absolute right-4 sm:right-10 md:right-16 lg:right-28 top-[80%] sm:top-[84%] md:top-[88%] z-25 pointer-events-none whitespace-nowrap">
            <span className="font-script text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-[#0A0A0A] italic font-normal tracking-wide transform -rotate-3 select-none drop-shadow-[0_2px_8px_rgba(244,243,238,0.9)]">
              {hero.scriptTagline}
            </span>
          </div>
        </div>
      </div>

      {/* Middle Asymmetric Micro-Copy & Center Layered Cutout Portrait */}
      <div className="relative z-20 mx-auto w-full max-w-[1920px] px-6 md:px-12 flex-1 flex items-end justify-between min-h-[440px] md:min-h-[520px]">
        {/* Left Column: Stacked Uppercase Specializations */}
        <div className="hidden sm:flex flex-col gap-1.5 pb-16 md:pb-20 max-w-[220px] z-25">
          {hero.roles.map((role, idx) => (
            <p
              key={idx}
              className="text-[11px] md:text-[12px] font-bold tracking-tight text-[#0A0A0A] uppercase font-sans"
            >
              {role}
            </p>
          ))}
        </div>

        {/* Center: Layered Monochrome Cutout Portrait (Anchored to Bottom Edge) */}
        <div className="absolute left-1/2 bottom-0 -translate-x-1/2 z-20 pointer-events-none w-[78vw] sm:w-[58vw] md:w-[44vw] lg:w-[35vw] max-w-[560px] h-[54vh] sm:h-[64vh] md:h-[70vh]">
          <div className="relative w-full h-full">
            <Image
              src="/portrait.png"
              alt={hero.name}
              fill
              priority
              className="object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.18)]"
              sizes="(max-width: 768px) 78vw, (max-width: 1200px) 44vw, 35vw"
            />
          </div>
        </div>

        {/* Right Column: Concise Editorial Bio */}
        <div className="hidden sm:block pb-16 md:pb-20 max-w-[260px] md:max-w-[310px] text-right z-25">
          <p className="text-[12px] md:text-[13px] leading-relaxed text-[#0A0A0A] font-medium font-sans">
            <span className="font-bold text-[#0A0A0A]">{hero.name}</span> is an AI
            Engineer and Systems Architect building high-throughput inference
            engines and verifiable agent reasoning swarms.
          </p>
        </div>
      </div>

      {/* Mobile Bio Fallback (Shown below portrait on small screens) */}
      <div className="sm:hidden px-6 pt-4 pb-2 text-center z-25 relative">
        <p className="text-[12px] text-neutral-800 leading-relaxed font-medium">
          {hero.bio}
        </p>
      </div>

      {/* Bottom Hero Bar */}
      <div className="relative z-30 mx-auto w-full max-w-[1920px] px-6 md:px-12 flex items-center justify-between text-[11px] md:text-[12px] font-medium text-neutral-800">
        {/* Left: Year Badge */}
        <div className="font-mono tracking-wider opacity-75">
          {hero.year}
        </div>

        {/* Center: Frosted Glass Pill CTA */}
        <button
          onClick={scrollToProjects}
          className="group flex items-center gap-2 rounded-full border border-black/15 bg-white/40 px-5 py-2.5 text-[11px] md:text-[12px] font-bold uppercase tracking-wider text-[#0A0A0A] backdrop-blur-md transition-all duration-300 hover:bg-[#0A0A0A] hover:text-white hover:border-[#0A0A0A] shadow-sm"
        >
          <span>{hero.ctaText}</span>
          <ArrowUpRight
            size={14}
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </button>

        {/* Right: Location */}
        <div className="font-sans font-semibold tracking-tight text-neutral-800">
          {hero.location}
        </div>
      </div>
    </section>
  );
}
