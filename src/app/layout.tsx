import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rohit Kumar — AI Engineer at TCS",
  description:
    "AI Engineer at Tata Consultancy Services building LLM applications, RAG pipelines, and multi-agent workflows in Python and Google Cloud. Google Cloud ACE & Anthropic Claude Certified Architect.",
  openGraph: {
    title: "Rohit Kumar — AI Engineer at TCS",
    description:
      "AI Engineer at TCS building LLM applications, RAG pipelines, and multi-agent tools in Python and Google Cloud.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="w-mod-js">
      <head>
        <link rel="stylesheet" href="/raycorral.css" />
      </head>
      <body className="body">
        {children}

        {/* Vendor Scripts in Exact Sequence */}
        <Script src="/scripts/jquery.min.js" strategy="beforeInteractive" />
        <Script src="/scripts/webflow.schunk.1.js" strategy="afterInteractive" />
        <Script src="/scripts/webflow.schunk.2.js" strategy="afterInteractive" />
        <Script src="/scripts/webflow.js" strategy="afterInteractive" />
        <Script src="/scripts/gsap.min.js" strategy="afterInteractive" />
        <Script src="/scripts/ScrollTrigger.min.js" strategy="afterInteractive" />
        <Script src="/scripts/CustomEase.min.js" strategy="afterInteractive" />
        <Script src="/scripts/SplitText.min.js" strategy="afterInteractive" />
        <Script src="/scripts/DrawSVGPlugin.min.js" strategy="afterInteractive" />
        <Script src="/scripts/Observer.min.js" strategy="afterInteractive" />
        <Script src="/scripts/Flip.min.js" strategy="afterInteractive" />
        <Script src="/scripts/lenis.min.js" strategy="afterInteractive" />
        <Script src="/unicornStudio.umd.js" strategy="afterInteractive" />
        <Script src="/scripts/hero-planet.js" strategy="afterInteractive" />
        <Script src="/scripts/raycorral-init.js" strategy="lazyOnload" />
        <Script src="/scripts/aurora-showcase.js" strategy="lazyOnload" />
        <Script src="/scripts/parlance-showcase.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
