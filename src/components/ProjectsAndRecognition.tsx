"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, ArrowUpRight, Cpu, Network, Shield, Eye, Database } from "lucide-react";
import { portfolioData, Project, RecognitionItem } from "@/data/portfolio";
import ProjectModal from "./ProjectModal";

export default function ProjectsAndRecognition() {
  const containerRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);

  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  const projects = portfolioData.projects;
  const recognition = portfolioData.recognition;
  const currentProject = projects[activeProjectIndex];

  const prevIndex = (activeProjectIndex - 1 + projects.length) % projects.length;
  const nextIndex = (activeProjectIndex + 1) % projects.length;

  const nextProject = () => {
    setActiveProjectIndex((prev) => (prev + 1) % projects.length);
  };

  const prevProject = () => {
    setActiveProjectIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkDesktop();
    window.addEventListener("resize", checkDesktop);

    const container = containerRef.current;
    const panels = panelsRef.current;

    if (!container || !panels) return;

    let ctx: gsap.Context | null = null;

    if (window.innerWidth >= 1024) {
      ctx = gsap.context(() => {
        gsap.to(panels, {
          xPercent: -50,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            pin: true,
            scrub: 0.7,
            start: "top top",
            end: () => "+=" + window.innerWidth * 1.1,
            invalidateOnRefresh: true,
          },
        });
      }, container);
    }

    return () => {
      window.removeEventListener("resize", checkDesktop);
      if (ctx) ctx.revert();
    };
  }, [isDesktop]);

  return (
    <>
      <div
        id="projects-container"
        ref={containerRef}
        className="relative w-full overflow-hidden bg-[#0A0A0A] text-white"
      >
        {/* Panels Wrapper: Desktop 200vw for horizontal scroll; Mobile standard stack */}
        <div
          ref={panelsRef}
          className="flex flex-col lg:flex-row w-full lg:w-[200vw] min-h-screen"
        >
          {/* ======================================================== */}
          {/* PANEL 1: SECTION 2 — FULL-BLEED FEATURED PROJECTS SHOWCASE */}
          {/* ======================================================== */}
          <section
            id="projects"
            className="relative w-full lg:w-[100vw] h-screen shrink-0 flex flex-col justify-between p-6 md:p-12 select-none overflow-hidden"
            style={{
              background: currentProject.visualTheme.bgGradient,
            }}
          >
            {/* Subtle Grid / Circuit Lines Visual Background */}
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:32px_32px]" />

            {/* Glowing Accent Spot */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none transition-all duration-700 opacity-40"
              style={{ backgroundColor: currentProject.visualTheme.accentColor }}
            />

            {/* TOP BAR: Progress Counter (01 ——— 05) */}
            <div className="relative z-20 flex items-center justify-between w-full pt-16 md:pt-14">
              <div className="hidden md:block text-xs font-mono tracking-widest text-white/40 uppercase">
                Architecture & Systems
              </div>

              {/* Progress Counter */}
              <div className="flex items-center gap-4 mx-auto md:mx-0">
                <span className="font-mono text-sm md:text-base font-bold text-white">
                  {currentProject.number}
                </span>
                <div className="relative w-28 md:w-44 h-[2px] bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full bg-[#991B1B] transition-all duration-500 rounded-full"
                    style={{
                      width: `${((activeProjectIndex + 1) / projects.length) * 100}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-sm md:text-base text-white/40">
                  0{projects.length}
                </span>
              </div>

              <div className="hidden md:block font-mono text-xs text-white/40 uppercase tracking-widest">
                {currentProject.year}
              </div>
            </div>

            {/* CENTER: MASSIVE TITLE WITH PEEKING ADJACENT TITLES */}
            <div className="relative z-20 my-auto flex items-center justify-between w-full overflow-hidden">
              {/* Previous Title Peeking on Left */}
              <button
                onClick={prevProject}
                className="hidden xl:block text-left text-white/25 hover:text-white/60 transition-all duration-300 font-display font-extrabold text-2xl lg:text-3xl max-w-[220px] truncate uppercase transform -translate-x-6 cursor-pointer"
              >
                ← {projects[prevIndex].title}
              </button>

              {/* Active Centered Project Title */}
              <div
                onClick={() => setSelectedProject(currentProject)}
                className="group cursor-pointer mx-auto text-center px-4 max-w-5xl transition-transform duration-300 hover:scale-[1.01]"
              >
                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#991B1B] animate-pulse" />
                  <span className="font-mono text-xs uppercase tracking-widest text-white/60">
                    {currentProject.category}
                  </span>
                </div>

                <h2 className="font-display font-black text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl tracking-tight uppercase leading-[0.95] text-white transition-all duration-500 group-hover:text-white/90">
                  {currentProject.title}
                </h2>

                <p className="mt-4 mx-auto max-w-2xl text-xs sm:text-sm md:text-base text-neutral-400 font-sans leading-relaxed line-clamp-2 md:line-clamp-none">
                  {currentProject.tagline}
                </p>
              </div>

              {/* Next Title Peeking on Right */}
              <button
                onClick={nextProject}
                className="hidden xl:block text-right text-white/25 hover:text-white/60 transition-all duration-300 font-display font-extrabold text-2xl lg:text-3xl max-w-[220px] truncate uppercase transform translate-x-6 cursor-pointer"
              >
                {projects[nextIndex].title} →
              </button>
            </div>

            {/* BOTTOM BAR: Selected Works Label + Floating Detail Preview Card + Carousel Controls */}
            <div className="relative z-20 flex items-end justify-between w-full pb-6 md:pb-8">
              {/* Bottom-Left: Eyebrow Label */}
              <div className="hidden sm:flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-white/60">
                <span className="h-2 w-2 rounded-full bg-[#991B1B]" />
                <span>Selected Works</span>
              </div>

              {/* Bottom-Center: Floating Square Detail Preview Card */}
              <div
                onClick={() => setSelectedProject(currentProject)}
                className="group cursor-pointer mx-auto sm:mx-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2 bottom-6 w-[260px] sm:w-[300px] rounded-lg border border-white/15 bg-black/60 backdrop-blur-xl p-3.5 transition-all duration-300 hover:border-white/30 hover:bg-black/80 shadow-2xl"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-white/50 mb-2">
                  <span>TELEMETRY METRIC</span>
                  <span className="text-[#991B1B] font-bold">
                    {currentProject.metrics[0].value}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-tight text-white group-hover:text-[#991B1B] transition-colors">
                      {currentProject.metrics[0].label}
                    </div>
                    <div className="text-[10px] text-white/40 font-mono">
                      Click to inspect full architecture
                    </div>
                  </div>
                  <div className="p-1.5 rounded-full bg-white/10 text-white group-hover:bg-[#991B1B] group-hover:text-white transition-all">
                    <ArrowUpRight size={14} />
                  </div>
                </div>
              </div>

              {/* Bottom-Right: Circular Carousel Controls */}
              <div className="flex items-center gap-3">
                <button
                  onClick={prevProject}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-white transition-all duration-200 hover:border-white hover:bg-white hover:text-black"
                  aria-label="Previous project"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={nextProject}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 backdrop-blur-md text-white transition-all duration-200 hover:border-white hover:bg-white hover:text-black"
                  aria-label="Next project"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </section>

          {/* ======================================================== */}
          {/* PANEL 2: SECTION 3 — RECOGNITION & PUBLICATIONS INDEX */}
          {/* ======================================================== */}
          <section
            id="recognition"
            className="relative w-full lg:w-[100vw] min-h-screen shrink-0 bg-[#0A0A0A] p-6 sm:p-10 md:p-16 lg:p-20 flex flex-col justify-center select-none"
          >
            {/* Ambient Noise Overlay */}
            <div className="noise-overlay absolute inset-0 z-0 pointer-events-none opacity-20" />

            <div className="relative z-10 mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
              {/* Left Column: Sticky Eyebrow Label with Red Dot */}
              <div className="lg:col-span-4 lg:sticky lg:top-24">
                <div className="flex items-center gap-2 mb-4">
                  <span className="h-2 w-2 rounded-full bg-[#991B1B]" />
                  <span className="font-mono text-xs uppercase tracking-widest text-white/70">
                    Recognition & Publications
                  </span>
                </div>
                <h3 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-white leading-tight">
                  PEER REVIEW, CITATIONS & IMPACT
                </h3>
                <p className="mt-4 text-sm text-neutral-400 font-sans leading-relaxed max-w-sm">
                  A chronological archive of peer-reviewed workshop papers, open-source model releases, trending repositories, and conference talks.
                </p>
              </div>

              {/* Right Column: Oversized Numbered Editorial List (01 through 07) */}
              <div className="lg:col-span-8 flex flex-col border-t border-white/15">
                {recognition.map((item) => (
                  <a
                    key={item.id}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex items-center justify-between py-5 md:py-7 border-b border-white/12 transition-all duration-300 hover:px-4 hover:bg-white/[0.04]"
                  >
                    {/* Index + Title */}
                    <div className="flex items-baseline gap-4 sm:gap-8">
                      <span className="font-mono text-xs sm:text-sm text-white/35 font-semibold group-hover:text-[#991B1B] transition-colors">
                        {item.number}
                      </span>
                      <div>
                        <div className="flex items-center gap-3">
                          <h4 className="font-display font-extrabold text-xl sm:text-2xl md:text-3xl uppercase tracking-tight text-white group-hover:text-white transition-transform duration-300 group-hover:translate-x-1">
                            {item.title}
                          </h4>
                          {item.badge && (
                            <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-white/10 text-white/70">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-neutral-400 font-sans mt-1 line-clamp-1 group-hover:text-neutral-300">
                          {item.venue}
                        </p>
                      </div>
                    </div>

                    {/* Right-Aligned Year & Arrow */}
                    <div className="flex items-center gap-4 sm:gap-6 pl-4">
                      <span className="font-mono text-xs sm:text-sm text-white/40 group-hover:text-white/80 transition-colors">
                        {item.year}
                      </span>
                      <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/60 transition-all duration-300 group-hover:border-[#991B1B] group-hover:bg-[#991B1B] group-hover:text-white group-hover:rotate-45">
                        <ArrowUpRight size={16} />
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}
