(function () {
  "use strict";

  const VERT = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG = `
    precision highp float;

    uniform vec2  iResolution;
    uniform float iTime;
    uniform float uHover;
    uniform float uReady;
    uniform vec2  uMouse;
    uniform float uMouseActive;
    uniform sampler2D uTex;

    const float PI = 3.14159265359;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbmJuno(vec2 p) {
      float s = 0.0;
      float amp = 0.52;
      for (int i = 0; i < 3; i++) {
        s += amp * vnoise(p);
        p = p * vec2(2.12, 2.28) + vec2(13.7, 7.3);
        amp *= 0.48;
      }
      return s;
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy + 0.5) / iResolution.xy;
      float aspect = iResolution.x / max(iResolution.y, 1.0);
      vec2 p = uv * 2.0 - 1.0;
      p.x *= aspect;

      float isMobile = step(aspect, 1.05);
      float R = mix(1.38, max(1.15, aspect * 1.38), isMobile);
      vec2 center = vec2(0.0, mix(-1.58, -R - 0.14, isMobile));

      vec2 rel = p - center;
      float dist = length(rel);

      if (dist >= R + 0.18) {
        gl_FragColor = vec4(0.0);
        return;
      }

      float px = 1.05 / max(iResolution.y, 1.0);
      float inside = 1.0 - smoothstep(R - px, R + px, dist);

      float distOut = max(0.0, dist - R);
      float haloDecay = exp(-distOut * 22.0);
      float tightRim = exp(-distOut * 88.0);
      float upperArcMask = smoothstep(-0.35, 0.45, rel.y / R);

      vec3 redHaloCol = mix(vec3(0.45, 0.01, 0.02), vec3(0.95, 0.14, 0.12), tightRim);
      float haloAlpha = haloDecay * 0.78 * uHover * upperArcMask;

      vec2 n2 = rel / R;
      float r2 = dot(n2, n2);
      float nz = sqrt(max(0.0, 1.0 - min(r2, 1.0)));
      vec3 N = normalize(vec3(n2.x, n2.y, nz));

      vec2 mShift = uMouse * 0.03 * uMouseActive;
      vec3 Ntilted = normalize(vec3(N.x - mShift.x, N.y - mShift.y, N.z));

      float lon = atan(Ntilted.x, max(0.001, Ntilted.z)) / (2.0 * PI) + 0.5;
      float lat = asin(clamp(Ntilted.y, -1.0, 1.0)) / PI + 0.5;

      float latBand = Ntilted.y * 13.0;
      float drift = iTime * 0.005 + 0.0075 * sin(latBand + iTime * 0.04);
      float texU = lon + drift;
      float texV = clamp(lat * 0.86 + 0.07, 0.02, 0.98);

      float h0 = texture2D(uTex, vec2(texU, texV)).r;
      float epsU = 0.00075;
      float epsV = 0.00110;
      float hR = texture2D(uTex, vec2(texU + epsU, texV)).r;
      float hL = texture2D(uTex, vec2(texU - epsU, texV)).r;
      float hU = texture2D(uTex, vec2(texU, clamp(texV + epsV, 0.01, 0.99))).r;
      float hD = texture2D(uTex, vec2(texU, clamp(texV - epsV, 0.01, 0.99))).r;

      float hDetail = texture2D(uTex, vec2(texU * 2.15 + 0.19, clamp(texV * 1.92, 0.02, 0.98))).r;
      vec2 flowGrad = vec2(hR - hL, hU - hD);
      vec2 junoCoord = vec2(texU * 44.0 + flowGrad.y * 12.0, texV * 96.0 - flowGrad.x * 16.0);
      float microWisp = fbmJuno(junoCoord);
      float fineShear = fbmJuno(vec2(texU * 92.0 - microWisp * 2.2, texV * 185.0 + h0 * 3.1));
      float filament = (microWisp * 0.62 + fineShear * 0.38) - 0.5;

      float storm = clamp(h0 * 0.76 + hDetail * 0.18 + filament * 0.19, 0.0, 1.0);
      float stormSculpt = pow(smoothstep(0.05, 0.96, storm), 1.38);

      vec3 tangentX = normalize(vec3(N.z, 0.0, -N.x + 1e-4));
      vec3 tangentY = normalize(cross(N, tangentX));
      float dX = (hR - hL) * 3.9 + filament * 0.12;
      float dY = (hU - hD) * 3.9 - filament * 0.10;
      vec3 Nrelief = normalize(Ntilted + tangentX * dX + tangentY * dY);

      vec3 keyDir = normalize(vec3(-0.26, 0.72, 0.64));
      vec3 fillDir = normalize(vec3(0.60, 0.32, 0.26));
      float diffKey = max(0.0, dot(Nrelief, keyDir));
      float diffFill = max(0.0, dot(Nrelief, fillDir));
      float limbDark = smoothstep(0.0, 0.56, nz);
      float topCrest = smoothstep(-0.25, 0.85, n2.y);

      float spec = pow(max(0.0, dot(Nrelief, normalize(keyDir + vec3(0.0, 0.0, 1.0)))), 26.0) * stormSculpt * 0.24;
      float rawLight = (0.26 + 0.72 * diffKey + 0.14 * diffFill) * mix(0.42, 1.0, limbDark) * mix(0.68, 1.08, topCrest);

      float bwRaw = stormSculpt * rawLight + spec;
      float bwVal = clamp((bwRaw * 1.15) / (0.72 + 0.45 * bwRaw), 0.0, 1.0);

      vec3 monoColor = vec3(bwVal * 0.93, bwVal * 0.94, bwVal * 0.97);
      monoColor += vec3(0.84, 0.88, 0.94) * pow(1.0 - nz, 5.2) * topCrest * 0.42;

      float mouseDist = length(p - uMouse);
      float thermalFocus = exp(-mouseDist * mouseDist * 1.45) * uMouseActive;
      float localHover = clamp(uHover * (0.90 + 0.22 * thermalFocus), 0.0, 1.0);

      vec3 cAbyss   = vec3(0.02, 0.002, 0.003);
      vec3 cBlood   = vec3(0.32, 0.010, 0.016);
      vec3 cCrimson = vec3(0.68, 0.035, 0.045);
      vec3 cScarlet = vec3(0.92, 0.125, 0.095);
      vec3 cCrest   = vec3(1.00, 0.780, 0.740);

      float rv = clamp(bwVal * (0.92 + 0.14 * thermalFocus), 0.0, 1.0);
      vec3 redColor = cAbyss;
      redColor = mix(redColor, cBlood,   smoothstep(0.05, 0.30, rv));
      redColor = mix(redColor, cCrimson, smoothstep(0.28, 0.60, rv));
      redColor = mix(redColor, cScarlet, smoothstep(0.58, 0.85, rv));
      redColor = mix(redColor, cCrest,   smoothstep(0.84, 0.99, rv));

      redColor += vec3(0.95, 0.10, 0.10) * pow(1.0 - nz, 3.4) * topCrest * (0.85 + 0.42 * thermalFocus);

      float organicHover = smoothstep(0.0, 1.0, clamp(localHover * 1.24 - (1.0 - stormSculpt) * 0.16 * (1.0 - localHover), 0.0, 1.0));
      vec3 planetCol = mix(monoColor, redColor, organicHover);

      vec3 finalRGB = mix(redHaloCol, planetCol, inside);
      float finalAlpha = max(inside, haloAlpha) * uReady;

      gl_FragColor = vec4(clamp(finalRGB, 0.0, 1.0), clamp(finalAlpha, 0.0, 1.0));
    }
  `;

  function initHeroPlanet() {
    const canvas = document.getElementById("hero-planet-canvas");
    const hero = document.querySelector(".hero");
    if (!canvas || !hero) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "default"
    });
    if (!gl) return;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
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
      uHover: gl.getUniformLocation(prog, "uHover"),
      uReady: gl.getUniformLocation(prog, "uReady"),
      uMouse: gl.getUniformLocation(prog, "uMouse"),
      uMouseActive: gl.getUniformLocation(prog, "uMouseActive"),
      uTex: gl.getUniformLocation(prog, "uTex")
    };

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 20, 22, 255]));

    let texReady = false;
    let readyVal = 0;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const aniso = gl.getExtension("EXT_texture_filter_anisotropic") || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
      if (aniso) {
        const maxAniso = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4;
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(maxAniso, 8));
      }
      gl.generateMipmap(gl.TEXTURE_2D);
      texReady = true;
      wake();
    };
    img.onerror = function () {
      if (!img.dataset.fallback) {
        img.dataset.fallback = "1";
        img.src = "/planet-storm-texture.jpg";
      }
    };
    img.src = "/planet-storm-4k.webp";

    let width = 0, height = 0;
    let rectLeft = 0, rectTop = 0, rectWidth = 1, rectHeight = 1;

    function measure() {
      // Full Retina 2x sharpness on Hero sphere for razor-crisp storm bands
      const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
      const r = canvas.getBoundingClientRect();
      rectLeft = r.left;
      rectTop = r.top;
      rectWidth = Math.max(1, r.width);
      rectHeight = Math.max(1, r.height);
      const w = Math.floor(rectWidth * dpr);
      const h = Math.floor(rectHeight * dpr);
      if (w !== width || h !== height) {
        width = w;
        height = h;
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    }

    measure();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(measure).observe(canvas);
    } else {
      window.addEventListener("resize", measure, { passive: true });
    }

    let targetHover = 0;
    let currentHover = 0;
    let mouseX = 0, mouseY = 0;
    let curMouseX = 0, curMouseY = 0;
    let targetMouseActive = 0, curMouseActive = 0;
    let lastInteractionTime = performance.now();

    function checkPlanetHover(clientX, clientY) {
      lastInteractionTime = performance.now();
      const u = (clientX - rectLeft) / rectWidth;
      const v = 1.0 - (clientY - rectTop) / rectHeight;
      const aspect = rectWidth / rectHeight;
      const px = (u * 2.0 - 1.0) * aspect;
      const py = v * 2.0 - 1.0;

      mouseX = px;
      mouseY = py;
      targetMouseActive = 1.0;

      const isMobile = aspect <= 1.05;
      const R = isMobile ? Math.max(1.15, aspect * 1.38) : 1.38;
      const cy = isMobile ? -R - 0.14 : -1.58;
      const dist = Math.hypot(px, py - cy);

      targetHover = dist <= R + 0.08 ? 1.0 : 0.0;
      wake();
    }

    hero.addEventListener("mousemove", function (e) {
      checkPlanetHover(e.clientX, e.clientY);
    }, { passive: true });

    hero.addEventListener("mouseleave", function () {
      lastInteractionTime = performance.now();
      targetHover = 0.0;
      targetMouseActive = 0.0;
      wake();
    }, { passive: true });

    hero.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches[0]) {
        checkPlanetHover(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    // Power-aware scheduling: stop rendering when tab hidden OR scrolled past sticky hero
    let isHeroVisibleOnScreen = true;
    let rafId = null;
    let lastDrawTime = 0;

    function shouldRun() {
      if (document.hidden) return false;
      if (window.scrollY >= (rectHeight || window.innerHeight) * 0.96) return false;
      return isHeroVisibleOnScreen;
    }

    function wake() {
      if (!rafId && shouldRun()) {
        rafId = requestAnimationFrame(render);
      }
    }

    window.addEventListener("scroll", function () {
      if (shouldRun()) {
        wake();
      }
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (shouldRun()) {
        lastDrawTime = 0;
        wake();
      }
    });

    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(function (entries) {
        isHeroVisibleOnScreen = entries[0].isIntersecting;
        if (shouldRun()) wake();
      }, { rootMargin: "120px" });
      io.observe(hero);
    }

    const startTime = performance.now();

    function render(now) {
      if (!shouldRun()) {
        rafId = null;
        return;
      }

      // Adaptive throttling: full 60fps during motion/hover, gentle 24fps at idle rest
      const isAnimatingHover = Math.abs(targetHover - currentHover) > 0.002 || Math.abs(targetMouseActive - curMouseActive) > 0.004 || currentHover > 0.005;
      const recentlyInteracted = (now - lastInteractionTime) < 2500 || readyVal < 1.0;
      const minInterval = (isAnimatingHover || recentlyInteracted) ? 0 : 41;

      if (minInterval > 0 && (now - lastDrawTime) < minInterval) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDrawTime = now;

      const t = (now - startTime) * 0.001;
      if (texReady && readyVal < 1.0) {
        readyVal = Math.min(1.0, readyVal + 0.06);
      }

      const hoverLerp = targetHover > currentHover ? 0.095 : 0.06;
      currentHover += (targetHover - currentHover) * hoverLerp;
      curMouseX += (mouseX - curMouseX) * 0.1;
      curMouseY += (mouseY - curMouseY) * 0.1;
      curMouseActive += (targetMouseActive - curMouseActive) * 0.08;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uni.iResolution, width, height);
      gl.uniform1f(uni.iTime, t);
      gl.uniform1f(uni.uHover, currentHover);
      gl.uniform1f(uni.uReady, readyVal);
      gl.uniform2f(uni.uMouse, curMouseX, curMouseY);
      gl.uniform1f(uni.uMouseActive, curMouseActive);
      gl.uniform1i(uni.uTex, 0);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(render);
    }

    wake();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeroPlanet);
  } else {
    initHeroPlanet();
  }
})();
