(function () {
  "use strict";

  const VERT_SRC = "attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }";

  const FRAG_SRC = [
    "precision highp float;",
    "uniform vec2  iResolution;",
    "uniform float iTime;",
    "uniform float uLow;",
    "uniform float uMid;",
    "uniform float uHigh;",
    "uniform float uResolved;",
    "uniform float uDock;",
    "uniform float uScale;",
    "uniform vec3  uPal0;",
    "uniform vec3  uPal1;",
    "uniform vec3  uPal2;",
    "uniform vec3  uPal3;",
    "uniform float uFlash;",
    "uniform float uAmp;",
    "uniform float uLight;",
    "uniform float uSplit;",
    "uniform float uIdle;",
    "uniform float uFlex;",
    "uniform float uEmerge;",
    "const float PI = 3.14159265359;",
    "const float AMPLITUDE  = 0.28;",
    "const float FREQ       = 1.1;",
    "const float ABER_FREQ  = 1.0;",
    "const float SPEED      = 2.1;",
    "const float ABERRATION = 2.4;",
    "const float THICKNESS  = 3.0;",
    "const float INTENSITY  = 2.0;",
    "const float FALLOFF    = 1.7;",
    "const float EDGE_MASK  = 0.4;",
    "const float BAND_FILL  = 30000.0;",
    "const float BAND_THICK = 0.08;",
    "const float SOFTNESS   = 2.5;",
    "const float LOW_AMP    = 1.45;",
    "const float LOW_INT    = 0.85;",
    "const float MID_ABER   = 0.34;",
    "const float MID_ABAMP  = 0.042;",
    "const float MID_SOFT   = 0.16;",
    "const float HIGH_ABER  = 0.24;",
    "const float HIGH_ABAMP = 0.048;",
    "const float UNRES_SCALE= 0.14;",
    "",
    "vec3 spectral4(int s){",
    "    if (s == 0) return uPal0;",
    "    if (s == 1) return uPal1;",
    "    if (s == 2) return uPal2;",
    "    return uPal3;",
    "}",
    "",
    "void main(){",
    "    vec2  R = iResolution.xy;",
    "    float aspect = R.x / R.y;",
    "    vec2  p = (gl_FragCoord.xy + 0.5) * 2.0 / R - 1.0;",
    "    p.x *= aspect;",
    "    float yScreen = p.y;",
    "    float mobShift = mix(0.04, -0.22, step(aspect, 0.85));",
    "    p.y += uDock * 1.06 + mobShift;",
    "    p /= max(uScale, 0.1);",
    "",
    "    float t     = iTime;",
    "    float low   = uLow;",
    "    float mid   = uMid;",
    "    float high  = uHigh;",
    "    float res   = clamp(mix(uResolved, 0.94 + 0.06 * smoothstep(0.0, 1.0, uResolved), uFlex), 0.0, 1.0);",
    "    float drift = mod(t, 20.0*PI) * SPEED;",
    "",
    "    float xN  = p.x / max(aspect, 1.0);",
    "    float env = cos(PI*0.5 * min(abs(0.9*xN), 1.0));",
    "    env *= env;",
    "",
    "    float flexBreath = mix(1.0, 1.52 + 0.30 * sin(t * 1.18), uFlex);",
    "    float A1    = (AMPLITUDE * flexBreath + 0.16*low*LOW_AMP*(1.0 - 0.72*uIdle)) * uAmp * mix(1.0, 0.34, uIdle);",
    "    float A2    = A1 + mid*MID_ABAMP + high*HIGH_ABAMP;",
    "    float AB    = (ABERRATION * mix(1.0, 1.56 + 0.25 * cos(t * 0.85), uFlex) + mid*MID_ABER + high*HIGH_ABER) * res * (1.0 - 0.94*uFlash);",
    "    float th    = mix(0.1, 0.01*THICKNESS, res);",
    "    float inten = mix(0.1, 0.01*(INTENSITY * mix(1.0, 1.48 + 0.20 * sin(t * 1.45), uFlex) + low*LOW_INT), res) * (1.0 + 3.2*uFlash);",
    "    float soft  = 0.01*res*max(0.0, SOFTNESS + mid*MID_SOFT);",
    "",
    "    float dUnres = max(length(p) - mix(0.012, UNRES_SCALE, res), 0.0);",
    "    float yMain  = A1 * env * res * sin(p.x*FREQ + drift) + uFlex * 0.095 * env * res * sin(p.x * 2.15 - t * 1.85);",
    "",
    "    float bandFillTh = max(BAND_THICK, 1e-4);",
    "    float bandAmt    = 1e-4 * BAND_FILL * inten;",
    "    vec3  num = vec3(0.0), den = vec3(0.0);",
    "    for(int s = 0; s < 4; s++){",
    "        vec3  pal = mix(vec3(1.0), spectral4(s), res);",
    "        vec3  hue = mix(pal, vec3(1.0), uFlash);",
    "        den += hue;",
    "        float ab  = mix(-AB, AB, float(s)/3.0);",
    "        float yL  = A2 * env * res * sin(p.x*ABER_FREQ + drift + ab) + uFlex * 0.11 * env * res * sin(p.x * 2.15 - t * 1.80 + float(s) * 0.48);",
    "        float d   = mix(dUnres, abs(p.y - yL), res);",
    "        float lor = mix(1.0/(1.0 + (0.02*d)*(0.02*d)), 1.0, res);",
    "        float line = inten / (sqrt(d*d + soft*soft) + th);",
    "        float lo = min(yMain, yL), hi = max(yMain, yL);",
    "        float dBand = max(0.0, max(p.y - hi, lo - p.y));",
    "        float band  = bandAmt / (dBand + bandFillTh);",
    "        num += hue * lor * (line + band);",
    "    }",
    "    float dLum = max(0.001, (den.r + den.g + den.b) / 3.0);",
    "    vec3 col = num / mix(den, vec3(dLum), 0.72);",
    "",
    "    float dM    = mix(dUnres, abs(p.y - yMain), res);",
    "    float lorM  = mix(1.0/(1.0 + (0.02*dM)*(0.02*dM)), 1.0, res);",
    "    float boost = (1.0 - res) * (14.0*low + 4.0);",
    "    col += 0.5 * inten * (lorM + boost) / (sqrt(dM*dM + soft*soft) + th);",
    "",
    "    col = pow(max(col, 0.0), vec3(1.5));",
    "    float emT = clamp((abs(yScreen) - 1.0) / (-max(EDGE_MASK, 1e-4)), 0.0, 1.0);",
    "    float em  = emT*emT*(3.0 - 2.0*emT);",
    "    float gauss = exp(-pow(xN*FALLOFF, 2.0));",
    "    col *= mix(1.0, em*gauss, res);",
    "    col *= res;",
    "    vec3 darkBed = mix(vec3(0.0), vec3(0.016, 0.020, 0.036) * exp(-pow(yScreen * 1.4, 2.0)) * gauss, uFlex);",
    "    vec3 baseBg = vec3(0.039, 0.039, 0.039);",
    "    gl_FragColor = vec4(clamp(baseBg + col + darkBed, 0.0, 1.0), 1.0);",
    "}"
  ].join("\n");

  const SPECTRAL = [
    [0.16, 0.86, 0.96],
    [0.98, 0.72, 0.36],
    [0.64, 0.34, 0.98],
    [0.34, 0.90, 0.86]
  ];

  function initAuroraShowcase() {
    const canvas = document.getElementById("aurora-showcase-canvas");
    if (!canvas) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "default" });
    if (!gl) return;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uni = {
      iResolution: gl.getUniformLocation(prog, "iResolution"),
      iTime: gl.getUniformLocation(prog, "iTime"),
      uLow: gl.getUniformLocation(prog, "uLow"),
      uMid: gl.getUniformLocation(prog, "uMid"),
      uHigh: gl.getUniformLocation(prog, "uHigh"),
      uResolved: gl.getUniformLocation(prog, "uResolved"),
      uDock: gl.getUniformLocation(prog, "uDock"),
      uScale: gl.getUniformLocation(prog, "uScale"),
      uPal0: gl.getUniformLocation(prog, "uPal0"),
      uPal1: gl.getUniformLocation(prog, "uPal1"),
      uPal2: gl.getUniformLocation(prog, "uPal2"),
      uPal3: gl.getUniformLocation(prog, "uPal3"),
      uFlash: gl.getUniformLocation(prog, "uFlash"),
      uAmp: gl.getUniformLocation(prog, "uAmp"),
      uLight: gl.getUniformLocation(prog, "uLight"),
      uSplit: gl.getUniformLocation(prog, "uSplit"),
      uIdle: gl.getUniformLocation(prog, "uIdle"),
      uFlex: gl.getUniformLocation(prog, "uFlex"),
      uEmerge: gl.getUniformLocation(prog, "uEmerge")
    };

    let width = 0, height = 0;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor((rect.width || window.innerWidth) * dpr));
      const h = Math.max(1, Math.floor((rect.height || window.innerHeight) * dpr));
      if (w !== width || h !== height) {
        width = w;
        height = h;
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    }

    resize();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener("resize", resize, { passive: true });
    }

    let isInViewport = true;
    let isSlideVisible = true;
    let rafId = null;
    let scrollBoost = 0;
    let lastScrollY = window.scrollY;
    let lastDrawTime = 0;

    const bgItem = canvas.closest("[data-layered-slider-bg]");

    function checkSlideVisible() {
      if (!bgItem) { isSlideVisible = true; return; }
      const op = parseFloat(bgItem.style.opacity);
      isSlideVisible = isNaN(op) ? true : op > 0.02;
    }

    function shouldRun() {
      return !document.hidden && isInViewport && isSlideVisible;
    }

    function wake() {
      checkSlideVisible();
      if (!rafId && shouldRun()) {
        rafId = requestAnimationFrame(render);
      }
    }

    if (bgItem && typeof MutationObserver !== "undefined") {
      new MutationObserver(wake).observe(bgItem, { attributes: true, attributeFilter: ["style", "data-active"] });
    }

    window.addEventListener("scroll", function () {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(1.0, scrollBoost + dy * 0.008);
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (shouldRun()) { lastDrawTime = 0; wake(); }
    });

    const section = document.getElementById("hero-slider") || canvas;
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(function (entries) {
        isInViewport = entries[0].isIntersecting;
        wake();
      }, { rootMargin: "150px" });
      io.observe(section);
    }

    const startTime = performance.now();

    function render(now) {
      checkSlideVisible();
      if (!shouldRun()) {
        rafId = null;
        return;
      }

      // Smooth 45fps GPU cap for aurora showcase (25% fewer GPU passes, silky smooth)
      if ((now - lastDrawTime) < 20 && scrollBoost < 0.05) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDrawTime = now;

      const t = (now - startTime) * 0.001;
      scrollBoost *= 0.94;

      const low = 0.24 + 0.12 * Math.sin(t * 1.3) + scrollBoost * 0.45;
      const mid = 0.20 + 0.10 * Math.cos(t * 1.9) + scrollBoost * 0.35;
      const high = 0.14 + 0.08 * Math.sin(t * 2.7) + scrollBoost * 0.25;

      gl.uniform2f(uni.iResolution, width, height);
      gl.uniform1f(uni.iTime, t);
      gl.uniform1f(uni.uLow, low);
      gl.uniform1f(uni.uMid, mid);
      gl.uniform1f(uni.uHigh, high);
      gl.uniform1f(uni.uResolved, 1.0);
      gl.uniform1f(uni.uDock, 0.0);
      gl.uniform1f(uni.uScale, 0.94);
      gl.uniform3fv(uni.uPal0, SPECTRAL[0]);
      gl.uniform3fv(uni.uPal1, SPECTRAL[1]);
      gl.uniform3fv(uni.uPal2, SPECTRAL[2]);
      gl.uniform3fv(uni.uPal3, SPECTRAL[3]);
      gl.uniform1f(uni.uFlash, 0.0);
      gl.uniform1f(uni.uAmp, 0.74 + scrollBoost * 0.32);
      gl.uniform1f(uni.uLight, 0.0);
      gl.uniform1f(uni.uSplit, 0.0);
      gl.uniform1f(uni.uIdle, 0.0);
      gl.uniform1f(uni.uFlex, 0.45 + scrollBoost * 0.45);
      gl.uniform1f(uni.uEmerge, 0.0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(render);
    }

    wake();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAuroraShowcase);
  } else {
    initAuroraShowcase();
  }
})();
