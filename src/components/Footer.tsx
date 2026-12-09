"use client";

import React, { useState, useEffect } from "react";
import { ArrowUpRight, Copy, Check, ArrowUp } from "lucide-react";
import { portfolioData } from "@/data/portfolio";

export default function Footer() {
  const { contact } = portfolioData;
  const [copied, setCopied] = useState(false);
  const [timeStr, setTimeStr] = useState("");

  const copyEmail = () => {
    navigator.clipboard.writeText(contact.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-US", {
          timeZone: "America/Los_Angeles",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer
      id="contact"
      className="relative w-full bg-[#0A0A0A] text-white pt-20 md:pt-32 pb-12 select-none overflow-hidden"
    >
      {/* Noise Texture */}
      <div className="noise-overlay absolute inset-0 z-0 pointer-events-none opacity-20" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10 md:px-12">
        {/* Top Eyebrow */}
        <div className="flex items-center justify-between border-b border-white/10 pb-6 mb-12">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#991B1B]" />
            <span className="font-mono text-xs uppercase tracking-widest text-white/60">
              Get In Touch
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-white/50">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>SF (PST): {timeStr || "12:00:00 PM"}</span>
          </div>
        </div>

        {/* Massive Editorial Headline */}
        <div className="mb-14 md:mb-20">
          <h2 className="font-display font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl uppercase tracking-tight leading-[0.92] text-white max-w-5xl">
            {contact.headline}
          </h2>
          <p className="mt-6 text-sm sm:text-base md:text-lg text-neutral-400 font-sans max-w-2xl leading-relaxed">
            {contact.subheadline}
          </p>
        </div>

        {/* Email Pill & Copy Button */}
        <div className="mb-16 md:mb-24 flex flex-wrap items-center gap-4">
          <a
            href={`mailto:${contact.email}`}
            className="group inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 px-6 sm:px-8 py-3.5 sm:py-4 text-base sm:text-xl font-mono text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
          >
            <span>{contact.email}</span>
            <ArrowUpRight
              size={20}
              className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </a>

          <button
            onClick={copyEmail}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3.5 text-xs font-mono uppercase tracking-wider text-white/70 hover:text-white hover:border-white/30 transition-all"
            aria-label="Copy email address"
          >
            {copied ? (
              <>
                <Check size={14} className="text-emerald-400" />
                <span className="text-emerald-400 font-semibold">Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Email</span>
              </>
            )}
          </button>
        </div>

        {/* Social Links Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 border-t border-white/10 pt-10 mb-16">
          {contact.socials.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col p-3 rounded-lg transition-colors hover:bg-white/[0.03]"
            >
              <div className="flex items-center justify-between text-xs font-mono text-white/40 group-hover:text-white transition-colors">
                <span>{social.name}</span>
                <ArrowUpRight
                  size={14}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
              <div className="mt-1 text-sm font-semibold text-white/80 group-hover:text-[#991B1B] transition-colors">
                {social.handle}
              </div>
            </a>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-white/10 pt-8 text-xs font-mono text-white/40">
          <div>
            © 2026 ROHIT KUMAR • ALL RIGHTS RESERVED
          </div>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#991B1B]" />
            <span>DESIGNED WITH PRECISION & CONVICTION</span>
          </div>

          {/* Back to top button */}
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 hover:text-white transition-colors"
          >
            <span>BACK TO TOP</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
