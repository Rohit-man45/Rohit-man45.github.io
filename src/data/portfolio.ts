export interface Project {
  id: string;
  number: string;
  title: string;
  tagline: string;
  category: string;
  year: string;
  description: string;
  architecture: string[];
  metrics: { label: string; value: string }[];
  tags: string[];
  link?: string;
  github?: string;
  visualTheme: {
    bgGradient: string;
    accentColor: string;
    accentGlow: string;
    diagramType: "distributed" | "agentic" | "neural" | "vision" | "slm";
  };
}

export interface RecognitionItem {
  id: string;
  number: string;
  title: string;
  venue: string;
  description: string;
  year: string;
  link: string;
  badge?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  aspect: string;
  color: string;
}

export const portfolioData = {
  hero: {
    name: "ROHIT KUMAR",
    scriptTagline: "Engineering intelligence that scales",
    roles: [
      "AI SYSTEMS ENGINEER",
      "LLM ARCHITECT",
      "ML RESEARCHER",
    ],
    bio: "Rohit Kumar is an AI Engineer and Systems Architect building high-throughput distributed inference engines, autonomous reasoning swarms, and domain-specialized small language models.",
    location: "San Francisco, CA",
    year: "© 2026",
    statusBadge: "Available for Q1/Q2 Advisory & Roles",
    ctaText: "EXPLORE WORK",
  },
  
  about: {
    eyebrow: "About & Philosophy",
    headline: "BRIDGING FRONTIER COGNITIVE MODELS AND PRODUCTION-GRADE DISTRIBUTED SYSTEMS.",
    paragraphs: [
      "With a background spanning distributed computing, GPU kernel optimization, and foundational LLM architectures, I focus on transforming cutting-edge research into resilient, sub-millisecond production realities.",
      "From running speculative decoding over multi-GPU clusters to orchestrating 50+ autonomous agents with mathematical formal verification, my work sits at the intersection of extreme speed, algorithmic precision, and intuitive human-AI symbiosis.",
    ],
    stats: [
      { label: "Token Throughput / s", value: "2.4M+" },
      { label: "Production Latency", value: "< 28ms" },
      { label: "Open Source Stars", value: "18.5k" },
      { label: "Citations & Papers", value: "650+" },
    ],
  },

  projects: [
    {
      id: "distributed-rag",
      number: "01",
      title: "DISTRIBUTED RAG ENGINE",
      tagline: "Ultra-low latency vector streaming with speculative reranking over 100M+ documents",
      category: "INFRASTRUCTURE & RETRIEVAL",
      year: "2025",
      description: "A horizontally partitionable vector and knowledge-graph hybrid engine designed for sub-40ms P99 latency across distributed vLLM clusters. Incorporates speculative token prefetching and FP8 KV-cache compression.",
      architecture: [
        "Hierarchical HNSW + sparse BM25 fusion layer",
        "Custom Triton kernels for quantized tensor similarity",
        "Asynchronous Ray cluster orchestration with zero-copy shared memory",
        "Adaptive context compression with token-budget guarantees",
      ],
      metrics: [
        { label: "P99 Query Latency", value: "32ms" },
        { label: "Document Scale", value: "120M+" },
        { label: "GPU Memory Footprint", value: "-64%" },
      ],
      tags: ["Distributed Systems", "vLLM", "Triton Kernels", "Ray", "HNSW"],
      link: "https://github.com",
      github: "https://github.com",
      visualTheme: {
        bgGradient: "radial-gradient(ellipse at 50% 40%, rgba(30, 41, 59, 0.8) 0%, rgba(10, 10, 10, 1) 75%)",
        accentColor: "#38bdf8",
        accentGlow: "rgba(56, 189, 248, 0.25)",
        diagramType: "distributed",
      },
    },
    {
      id: "agentic-code-reviewer",
      number: "02",
      title: "MULTI-AGENT SWARM",
      tagline: "Autonomous cooperative code synthesis with AST verification and self-healing test loops",
      category: "AUTONOMOUS REASONING",
      year: "2025",
      description: "An agentic graph execution framework where specialized LLM personas collaborate to analyze pull requests, synthesize patches, execute sandbox tests, and guarantee zero regressions through formal AST verification.",
      architecture: [
        "Directed Acyclic Graph (DAG) actor model with dynamic state rollback",
        "Language Server Protocol (LSP) integration for semantic code understanding",
        "Isolated Docker micro-VM sandboxes with kernel seccomp filters",
        "Monte Carlo Tree Search (MCTS) for multi-path hypothesis testing",
      ],
      metrics: [
        { label: "First-Pass Bug Resolution", value: "89.4%" },
        { label: "Concurrent Swarm Nodes", value: "64" },
        { label: "Mean Verification Time", value: "4.2s" },
      ],
      tags: ["Multi-Agent Systems", "LangGraph", "Tree of Thoughts", "Docker Sandboxing"],
      link: "https://github.com",
      github: "https://github.com",
      visualTheme: {
        bgGradient: "radial-gradient(ellipse at 50% 40%, rgba(88, 28, 135, 0.6) 0%, rgba(10, 10, 10, 1) 75%)",
        accentColor: "#c084fc",
        accentGlow: "rgba(192, 132, 252, 0.25)",
        diagramType: "agentic",
      },
    },
    {
      id: "realtime-vision-pipeline",
      number: "03",
      title: "REAL-TIME VISION PIPELINE",
      tagline: "Edge-optimized tensor streaming with WebRTC for zero-lag spatial inference at 60 FPS",
      category: "EDGE MULTIMODAL INFERENCE",
      year: "2024",
      description: "High-throughput end-to-end video streaming pipeline executing real-time object tracking, depth estimation, and natural language scene commentary directly from live browser feeds.",
      architecture: [
        "Hardware-accelerated NVDEC/NVENC video decode pipeline",
        "TensorRT-LLM optimized vision transformer (ViT) backbones",
        "Bidirectional WebSockets with binary flatbuffers protocol",
        "Continuous temporal token cache with motion-vector filtering",
      ],
      metrics: [
        { label: "Frame Rate", value: "60 FPS" },
        { label: "Glass-to-Glass Latency", value: "18ms" },
        { label: "Model Size (INT4)", value: "1.8 GB" },
      ],
      tags: ["WebRTC", "TensorRT", "Vision Transformers", "C++", "CUDA"],
      link: "https://github.com",
      github: "https://github.com",
      visualTheme: {
        bgGradient: "radial-gradient(ellipse at 50% 40%, rgba(153, 27, 27, 0.6) 0%, rgba(10, 10, 10, 1) 75%)",
        accentColor: "#ef4444",
        accentGlow: "rgba(239, 68, 68, 0.25)",
        diagramType: "vision",
      },
    },
    {
      id: "finetuned-domain-slm",
      number: "04",
      title: "DOMAIN REASONING SLM",
      tagline: "Distilled 3B small language model matching 70B teacher accuracy on formal proofs",
      category: "MODEL DISTILLATION & RL",
      year: "2024",
      description: "Specialized compact model distilled from frontier reasoning models via RLVR (Reinforcement Learning with Verifiable Rewards). Tailored for offline on-device deployment with extreme energy efficiency.",
      architecture: [
        "Curated multi-turn chain-of-thought distillation datasets",
        "Direct Preference Optimization (DPO) with mathematical verification rewards",
        "Custom activation caching and speculative draft verification",
        "Apple Silicon Metal Performance Shaders (MPS) optimizations",
      ],
      metrics: [
        { label: "GSM8K Benchmark", value: "91.2%" },
        { label: "Inference Speed (M3 Max)", value: "115 tok/s" },
        { label: "Parameter Footprint", value: "3.2B" },
      ],
      tags: ["Model Distillation", "RLHF / DPO", "PyTorch", "Apple MPS", "LoRA"],
      link: "https://github.com",
      github: "https://github.com",
      visualTheme: {
        bgGradient: "radial-gradient(ellipse at 50% 40%, rgba(19, 78, 74, 0.6) 0%, rgba(10, 10, 10, 1) 75%)",
        accentColor: "#2dd4bf",
        accentGlow: "rgba(45, 212, 191, 0.25)",
        diagramType: "slm",
      },
    },
    {
      id: "neural-graph-memory",
      number: "05",
      title: "NEURAL GRAPH MEMORY",
      tagline: "Lifelong episodic memory and associative recall for autonomous continuous learning",
      category: "COGNITIVE ARCHITECTURES",
      year: "2024",
      description: "Dynamic hypergraph memory engine enabling foundation models to retain facts, emotional tone, and cross-session semantic associations without catastrophic forgetting.",
      architecture: [
        "Differentiable neural memory addressing with temporal decay",
        "Entity-relation-entity tripartite graph indexing",
        "Spreading activation algorithms for intuitive recall",
        "Self-compacting graph pruning inspired by human consolidation",
      ],
      metrics: [
        { label: "Recall Precision", value: "96.7%" },
        { label: "Memory Graph Nodes", value: "500k+" },
        { label: "Consolidation Overhead", value: "< 2ms" },
      ],
      tags: ["Graph Neural Networks", "Episodic Memory", "Cognitive AI", "Rust"],
      link: "https://github.com",
      github: "https://github.com",
      visualTheme: {
        bgGradient: "radial-gradient(ellipse at 50% 40%, rgba(120, 53, 15, 0.6) 0%, rgba(10, 10, 10, 1) 75%)",
        accentColor: "#fbbf24",
        accentGlow: "rgba(251, 191, 36, 0.25)",
        diagramType: "neural",
      },
    },
  ] as Project[],

  recognition: [
    {
      id: "neurips",
      number: "01",
      title: "NEURIPS WORKSHOP",
      venue: "Conference on Neural Information Processing Systems",
      description: "First author: 'Scalable Speculative Decoding via Dynamic Draft Routing in Heterogeneous GPU Clusters'.",
      year: "2025",
      link: "https://neurips.cc",
      badge: "Oral Presentation",
    },
    {
      id: "arxiv-preprint",
      number: "02",
      title: "ARXIV PREPRINT",
      venue: "Distributed AI & Systems",
      description: "Co-author: 'Verifiable Multi-Agent Protocols: Eliminating Hallucinations in Automated Code Review Loops'.",
      year: "2025",
      link: "https://arxiv.org",
      badge: "Preprint",
    },
    {
      id: "huggingface",
      number: "03",
      title: "HUGGING FACE TRENDING",
      venue: "Open Source Model Hub",
      description: "Fine-tuned 3B Reasoning SLM reached #1 on Trending Models with 140k+ downloads within first 7 days.",
      year: "2024",
      link: "https://huggingface.co",
      badge: "Top 1 Trending",
    },
    {
      id: "github-trending",
      number: "04",
      title: "GITHUB TRENDING #1",
      venue: "Developer Community",
      description: "OpenAgent framework surged to #1 Global Trending repository; cited in 80+ research papers and used by 5k+ teams.",
      year: "2024",
      link: "https://github.com",
      badge: "12k Stars",
    },
    {
      id: "hackathon-winner",
      number: "05",
      title: "GLOBAL AI HACKATHON",
      venue: "San Francisco AI Week",
      description: "Grand Prize Winner out of 420 teams for building the lowest-latency multimodal spatial reasoning copilot.",
      year: "2024",
      link: "https://hackathon.ai",
      badge: "Grand Prize",
    },
    {
      id: "tech-blog",
      number: "06",
      title: "TECH BLOG & ESSAYS",
      venue: "Substack & Personal Journal",
      description: "Author of 'Latent Spaces & Compute Grids', read by over 18,000 ML engineers and research directors.",
      year: "2023",
      link: "https://substack.com",
      badge: "18k Readers",
    },
    {
      id: "ai-summit",
      number: "07",
      title: "AI SUMMIT KEYNOTE",
      venue: "Enterprise AI Conference",
      description: "Keynote presentation: 'Moving Beyond Simple RAG: Deterministic Reasoning at Production Scale'.",
      year: "2023",
      link: "https://theaisummit.com",
      badge: "Invited Keynote",
    },
  ] as RecognitionItem[],

  openSource: {
    eyebrow: "Open Source & Mission",
    stampText: "OPEN SOURCE • FRONTIER AI RESEARCH • LLM SYSTEMS ARCHITECTURE •",
    statementPart1: "IN 2024, FOUNDED ",
    highlightPart: "THE OPEN COGNITION COLLECTIVE",
    statementPart2: ", A NON-PROFIT OPEN RESEARCH INITIATIVE DEDICATED TO DEVELOPING ACCESSIBLE, HIGH-EFFICIENCY REASONING FOUNDATION MODELS AND HARDWARE-EFFICIENT INFERENCE ALGORITHMS FOR DEVELOPERS WORLDWIDE.",
    ctaText: "EXPLORE GITHUB ↗",
    ctaLink: "https://github.com",
    gallery: [
      {
        id: "conf-keynote",
        title: "NeurIPS Systems Workshop",
        subtitle: "Presenting Speculative Decoding",
        tag: "Conference 2025",
        aspect: "aspect-[4/3]",
        color: "from-neutral-800 to-neutral-900",
      },
      {
        id: "hackathon",
        title: "San Francisco Hackathon",
        subtitle: "Grand Prize Demo Presentation",
        tag: "Award 2024",
        aspect: "aspect-[16/10]",
        color: "from-stone-800 to-stone-900",
      },
      {
        id: "lab-cluster",
        title: "H100 GPU Cluster Lab",
        subtitle: "Benchmarking Distributed Ray KV-Cache",
        tag: "Infrastructure",
        aspect: "aspect-[4/3]",
        color: "from-zinc-800 to-zinc-950",
      },
      {
        id: "community-sprint",
        title: "OpenAgent Sprint in SF",
        subtitle: "Core Maintainers Working Session",
        tag: "Open Source",
        aspect: "aspect-[16/10]",
        color: "from-neutral-900 to-black",
      },
      {
        id: "podcast-demo",
        title: "AI Architecture Podcast",
        subtitle: "Live Inference Telemetry Deep Dive",
        tag: "Media 2024",
        aspect: "aspect-[4/3]",
        color: "from-stone-900 to-neutral-900",
      },
    ] as GalleryItem[],
  },

  contact: {
    headline: "LET'S BUILD SCALABLE INTELLIGENCE.",
    subheadline: "Whether you need advisory on distributed AI infrastructure, high-throughput model serving, or are interested in collaborating on open research — my inbox is always open.",
    email: "rohit@kumar.ai",
    location: "San Francisco, California",
    availability: "Available for Q1/Q2 Consulting, Keynotes & Advisory",
    socials: [
      { name: "GitHub", url: "https://github.com", handle: "@rohitkumar" },
      { name: "X / Twitter", url: "https://x.com", handle: "@rohitkumar_ai" },
      { name: "LinkedIn", url: "https://linkedin.com", handle: "/in/rohitkumar-ai" },
      { name: "Hugging Face", url: "https://huggingface.co", handle: "@rohitkumar" },
      { name: "Google Scholar", url: "https://scholar.google.com", handle: "Rohit Kumar" },
    ],
  },
};
