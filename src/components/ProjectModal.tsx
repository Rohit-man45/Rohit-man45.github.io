"use client";

import React, { useEffect } from "react";
import { X, ArrowUpRight, ExternalLink, Cpu, Zap, Layers, Activity, Code2 } from "lucide-react";
import { Project } from "@/data/portfolio";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (project) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 select-none">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
      />

      {/* Modal Dialog Card */}
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/15 bg-[#0F0F0F] text-white shadow-2xl p-6 md:p-10 transition-all duration-300 animate-in fade-in zoom-in-95">
        {/* Header Bar */}
        <div className="flex items-start justify-between border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
                {project.category}
              </span>
              <span className="text-white/20">•</span>
              <span className="font-mono text-xs text-white/50">{project.year}</span>
            </div>
            <h2 className="text-2xl md:text-4xl font-extrabold uppercase tracking-tight font-display text-white">
              {project.title}
            </h2>
            <p className="mt-2 text-sm md:text-base text-neutral-400 font-sans max-w-2xl leading-relaxed">
              {project.tagline}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full border border-white/15 bg-white/5 text-white/70 hover:text-white hover:bg-white/15 transition-all"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-8">
          {project.metrics.map((metric, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-white/10 bg-white/[0.03] p-4 flex flex-col justify-between"
            >
              <div className="flex items-center gap-2 text-white/50 text-xs font-mono uppercase mb-2">
                <Activity size={14} className="text-[#991B1B]" />
                {metric.label}
              </div>
              <div className="text-2xl md:text-3xl font-extrabold font-display tracking-tight text-white">
                {metric.value}
              </div>
            </div>
          ))}
        </div>

        {/* Deep Dive Description */}
        <div className="space-y-4 text-sm md:text-base text-neutral-300 leading-relaxed font-sans mb-8">
          <h3 className="text-xs uppercase tracking-widest font-mono text-white/50">
            System Architecture Overview
          </h3>
          <p>{project.description}</p>
        </div>

        {/* Technical Architecture Pillars */}
        <div className="mb-8">
          <h3 className="text-xs uppercase tracking-widest font-mono text-white/50 mb-4">
            Core Implementation Highlights
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {project.architecture.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-md border border-white/10 bg-white/[0.02] p-3 text-xs md:text-sm text-neutral-300"
              >
                <Layers size={16} className="text-[#991B1B] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-8">
          {project.tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-3 py-1 rounded-full text-xs font-mono border border-white/10 bg-white/5 text-neutral-300"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-4 pt-6 border-t border-white/10">
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-black transition-all"
            >
              <Code2 size={15} />
              <span>Source Repository</span>
              <ArrowUpRight size={14} />
            </a>
          )}
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full bg-[#991B1B] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#b91c1c] transition-all"
            >
              <ExternalLink size={15} />
              <span>Interactive Demo</span>
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
