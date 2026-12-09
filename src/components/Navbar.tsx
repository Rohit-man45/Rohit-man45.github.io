"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

interface NavbarProps {
  currentSection?: string;
}

export default function Navbar({ currentSection = "home" }: NavbarProps) {
  const [activeSection, setActiveSection] = useState(currentSection);
  const [isDarkBg, setIsDarkBg] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const viewportH = window.innerHeight;

          const hero = document.getElementById("hero");
          const projects = document.getElementById("projects");
          const recognition = document.getElementById("recognition");
          const mission = document.getElementById("mission");
          const contact = document.getElementById("contact");

          const sections = [
            { id: "contact", el: contact, isDark: true },
            { id: "mission", el: mission, isDark: false },
            { id: "recognition", el: recognition, isDark: true },
            { id: "projects", el: projects, isDark: true },
            { id: "home", el: hero, isDark: false },
          ];

          for (const s of sections) {
            if (s.el) {
              const rect = s.el.getBoundingClientRect();
              if (rect.top <= viewportH * 0.45) {
                setActiveSection(s.id);
                setIsDarkBg(s.isDark);
                break;
              }
            }
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "#hero", id: "home" },
    { label: "About", href: "#about", id: "about" },
    { label: "Projects", href: "#projects", id: "projects" },
    { label: "Recognition", href: "#recognition", id: "recognition" },
    { label: "Mission", href: "#mission", id: "mission" },
    { label: "Contact", href: "#contact", id: "contact" },
  ];

  const scrollTo = (href: string) => {
    setMobileMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 py-5 md:px-12 md:py-6 transition-colors duration-500 pointer-events-auto select-none ${
          isDarkBg ? "text-white" : "text-[#0A0A0A]"
        }`}
      >
        {/* Left: Minimalist Signature Monogram (Turns Crimson Red on Hover, Never Hides) */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("#hero");
          }}
          className="group relative z-[101] flex items-center gap-3 cursor-pointer py-1"
          aria-label="Home"
        >
          <svg
            className="h-8 w-24 transition-transform duration-300 group-hover:scale-105"
            viewBox="0 0 100 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 28 C 8 10, 16 6, 22 6 C 28 6, 30 14, 24 20 C 18 26, 12 28, 22 28 C 30 28, 38 18, 44 8 C 48 2, 54 2, 54 8 C 54 18, 44 28, 62 26 C 72 25, 84 14, 94 6"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-colors duration-300 group-hover:stroke-[#991B1B] ${
                isDarkBg ? "stroke-white" : "stroke-[#0A0A0A]"
              }`}
            />
          </svg>
        </a>

        {/* Right: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 text-[13px] tracking-wide font-medium relative z-[101]">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.href);
                }}
                className={`relative px-3.5 py-1.5 transition-all duration-300 rounded-[3px] ${
                  isActive
                    ? isDarkBg
                      ? "bg-white text-black font-semibold shadow-sm"
                      : "bg-[#0A0A0A] text-white font-semibold shadow-sm"
                    : isDarkBg
                    ? "hover:text-neutral-300"
                    : "hover:text-neutral-600"
                }`}
              >
                {link.label}
              </a>
            );
          })}

          {/* Status Indicator Dot */}
          <div className="ml-5 flex items-center gap-2 pl-3 border-l border-current/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#991B1B] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#991B1B]"></span>
            </span>
            <span className="text-[10px] uppercase tracking-widest opacity-60 font-mono">
              Available
            </span>
          </div>
        </nav>

        {/* Mobile Hamburger Button (Strictly z-[101] above any background effect) */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="relative z-[101] md:hidden p-2 rounded focus:outline-none transition-colors duration-300 hover:text-[#991B1B]"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </header>

      {/* Mobile Drawer Menu (Strictly z-[105] on top of everything) */}
      {mobileMenuOpen && (
        <div
          className={`fixed inset-0 z-[105] flex flex-col justify-between p-8 pt-28 backdrop-blur-2xl md:hidden transition-all duration-300 ${
            isDarkBg ? "bg-black/95 text-white" : "bg-[#F4F3EE]/95 text-black"
          }`}
        >
          <div className="flex flex-col gap-6 text-2xl font-bold uppercase tracking-tight font-display">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(link.href);
                }}
                className="flex items-center justify-between border-b border-current/10 pb-4 transition-colors hover:text-[#991B1B]"
              >
                <span>{link.label}</span>
                <ArrowUpRight size={20} className="opacity-50" />
              </a>
            ))}
          </div>

          <div className="flex flex-col gap-3 text-sm opacity-70 font-mono">
            <div>ROHIT KUMAR — AI SYSTEMS ARCHITECT</div>
            <div>SAN FRANCISCO, CA • © 2026</div>
          </div>
        </div>
      )}
    </>
  );
}
