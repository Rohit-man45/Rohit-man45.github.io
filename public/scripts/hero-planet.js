(function () {
  "use strict";

  const VERT = `
    attribute vec2 aPos;
    void main() {
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  // Real 4K NASA/Hubble/Cassini Jupiter equirectangular map rendered with physically-based
  // gas-giant atmospheric optics (Minnaert limb darkening + subtle Rayleigh limb scatter).
  // - Zero procedural cartoon stripes or ovals
  // - Zero rocky bump-mapping or plastic specular glare
  // - Seamless mip-filtered spherical projection (with derivative seam fix)
  // - Silver-gelatin monochrome (#f8f7f2 / #0c0c0c) -> deep eclipse crimson hover (#990000)
  function buildFrag(useGrad) {
    const ext = useGrad
      ? "#extension GL_OES_standard_derivatives : enable\n#extension GL_EXT_shader_texture_lod : enable\n"
      : "";
    const samplerFn = useGrad
      ? `
        vec4 samplePlanet(sampler2D tex, vec2 uv) {
          vec2 dx = dFdx(uv);
          vec2 dy = dFdy(uv);
          if (dx.x > 0.5) dx.x -= 1.0;
          if (dx.x < -0.5) dx.x += 1.0;
          if (dy.x > 0.5) dy.x -= 1.0;
          if (dy.x < -0.5) dy.x += 1.0;
          return texture2DGradEXT(tex, uv, dx, dy);
        }
      `
      : `
        vec4 samplePlanet(sampler2D tex, vec2 uv) {
          return texture2D(tex, uv);
        }
      `;

    return `
      ${ext}
      precision highp float;

      uniform vec2      iResolution;
      uniform float     iTime;
      uniform float     uHover;
      uniform float     uReady;
      uniform vec2      uMouse;
      uniform float     uMouseActive;
      uniform sampler2D uTex;

      const float PI  = 3.14159265359;
      const float TAU = 6.28318530718;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      vec3 rotX(vec3 v, float a) {
        float c = cos(a), s = sin(a);
        return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
      }

      vec3 rotZ(vec3 v, float a) {
        float c = cos(a), s = sin(a);
        return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
      }

      ${samplerFn}

      void main() {
        vec2 uv = (gl_FragCoord.xy + 0.5) / iResolution.xy;
        float aspect = iResolution.x / max(iResolution.y, 1.0);
        vec2 p = uv * 2.0 - 1.0;
        p.x *= aspect;

        // Majestic curved horizon arc leaving bottom corners cleanly over #f8f7f2 ivory
        float isMobile = step(aspect, 1.05);
        float R = mix(1.26, max(1.12, aspect * 1.48), isMobile);
        vec2 center = vec2(0.0, mix(-1.40, -R - 0.15, isMobile));

        vec2 rel = p - center;
        float dist = length(rel);

        if (dist >= R + 0.18) {
          gl_FragColor = vec4(0.0);
          return;
        }

        // Crisp sub-pixel anti-aliased sphere limb
        float px = 1.15 / max(iResolution.y, 1.0);
        float inside = 1.0 - smoothstep(R - px, R + px * 1.15, dist);

        vec2 n2 = rel / R;
        float r2 = dot(n2, n2);
        float nz = sqrt(max(0.0, 1.0 - min(r2, 1.0)));
        vec3 Nview = normalize(vec3(n2.x, n2.y, nz));

        // Gentle pointer-reactive parallax tilt
        vec2 mShift = uMouse * 0.022 * uMouseActive;
        vec3 Nlit = normalize(vec3(Nview.x - mShift.x, Nview.y - mShift.y, Nview.z));

        // Pitch visible arc down onto Jupiter's lush equatorial zone, festoons & Great Red Spot
        // (Center of visible arc sits at n2.y ~ 0.66 -> +0.72 rad)
        vec3 Np = rotX(Nlit, 0.72);
        Np = rotZ(Np, -0.095); // subtle authentic ~5.5 deg axial tilt

        float lon = atan(Np.x, Np.z) / TAU + 0.5;
        float lat = 0.5 - asin(clamp(Np.y, -1.0, 1.0)) / PI;

        // Frame Great Red Spot (~u=0.365) gracefully slightly left-of-center with ultra-gentle slow drift
        float texU = lon - 0.105 + iTime * 0.0022;
        float texV = clamp(lat, 0.01, 0.99);

        float albedo = samplePlanet(uTex, vec2(texU, texV)).r;

        // Elevated upper-left solar key lighting for genuine spherical depth
        vec3 sunDir = normalize(vec3(-0.34, 0.58, 0.74));
        float ndl = max(0.0, dot(Nlit, sunDir));
        float ndv = max(0.0, Nview.z);
        float upperArc = smoothstep(-0.22, 0.52, n2.y);

        // Delicate outer Rayleigh atmospheric limb mist (subtle, never neon)
        float distOut = max(0.0, dist - R);
        float atmoMask = smoothstep(-0.35, 0.45, n2.y) * (0.45 + 0.55 * smoothstep(-0.35, 0.72, -n2.x * 0.40 + n2.y * 0.92));
        float haloStr = (exp(-distOut * 130.0) * 0.42 + exp(-distOut * 34.0) * 0.11 + exp(-distOut * 12.0) * 0.03) * atmoMask;
        vec3 monoHaloCol = mix(vec3(0.42, 0.43, 0.46), vec3(0.86, 0.85, 0.82), exp(-distOut * 95.0));
        vec3 redHaloCol  = mix(vec3(0.40, 0.04, 0.05), vec3(0.92, 0.22, 0.18), exp(-distOut * 95.0));
        vec3 haloRGB = mix(monoHaloCol, redHaloCol, uHover);
        float haloAlpha = haloStr * mix(0.32, 0.88, uHover);

        // Physically authentic Minnaert planetary limb darkening for real gas giants
        float k = 0.88;
        float minnaert = pow(max(0.001, ndl), k) * pow(max(0.001, ndv), max(0.0, k - 0.58));
        float wrapped = clamp((dot(Nlit, sunDir) + 0.22) / 1.22, 0.0, 1.0);
        float light = mix(0.14, 1.06, wrapped * 0.34 + minnaert * 0.74);
        light *= mix(0.76, 1.08, upperArc);

        // Soft upper-atmosphere scattering haze curving across the sunlit limb
        float limb = pow(clamp(1.0 - ndv, 0.0, 1.0), 4.0);
        float innerScatter = limb * (0.28 + 0.72 * wrapped) * upperArc;

        // Clean photographic contrast preserving all delicate NASA festoons & swirls
        float cloud = clamp((albedo - 0.5) * 1.18 + 0.5, 0.02, 0.99);
        float tonal = cloud * light;
        tonal = clamp(tonal / (0.86 + 0.24 * tonal), 0.0, 1.0);

        // 1) Monochrome Silver-Gelatin Editorial Palette (matches #f8f7f2 ivory & #0c0c0c ink)
        vec3 mShadow = vec3(0.045, 0.048, 0.055);
        vec3 mBelt   = vec3(0.180, 0.186, 0.198);
        vec3 mMid    = vec3(0.455, 0.460, 0.468);
        vec3 mZone   = vec3(0.755, 0.752, 0.742);
        vec3 mCrest  = vec3(0.950, 0.942, 0.918);

        vec3 monoCol = mShadow;
        monoCol = mix(monoCol, mBelt,  smoothstep(0.04, 0.28, tonal));
        monoCol = mix(monoCol, mMid,   smoothstep(0.24, 0.54, tonal));
        monoCol = mix(monoCol, mZone,  smoothstep(0.48, 0.78, tonal));
        monoCol = mix(monoCol, mCrest, smoothstep(0.74, 0.98, tonal));
        monoCol = mix(monoCol, vec3(0.86, 0.87, 0.89), innerScatter * 0.46);

        // 2) Refined Eclipse-Crimson Infrared Hover Palette (harmonized with --accent: #990000)
        float mouseDist = length(p - uMouse);
        float thermal = exp(-mouseDist * mouseDist * 1.25) * uMouseActive;
        float rt = clamp(tonal * (0.94 + 0.10 * thermal), 0.0, 1.0);

        vec3 rShadow = vec3(0.048, 0.008, 0.011);
        vec3 rBelt   = vec3(0.220, 0.024, 0.030);
        vec3 rMid    = vec3(0.515, 0.064, 0.062);
        vec3 rZone   = vec3(0.775, 0.195, 0.160);
        vec3 rCrest  = vec3(0.955, 0.805, 0.760);

        vec3 redCol = rShadow;
        redCol = mix(redCol, rBelt,  smoothstep(0.04, 0.28, rt));
        redCol = mix(redCol, rMid,   smoothstep(0.24, 0.54, rt));
        redCol = mix(redCol, rZone,  smoothstep(0.48, 0.78, rt));
        redCol = mix(redCol, rCrest, smoothstep(0.74, 0.98, rt));
        redCol = mix(redCol, vec3(0.94, 0.28, 0.22), innerScatter * (0.58 + 0.18 * thermal));

        float blendHover = smoothstep(0.0, 1.0, clamp(uHover * (1.12 + 0.15 * thermal) - (1.0 - albedo) * 0.12 * (1.0 - uHover), 0.0, 1.0));
        vec3 planetRGB = mix(monoCol, redCol, blendHover);

        // Whisper-subtle photographic grain preventing 8-bit banding on shadow terminator
        float grain = (hash21(gl_FragCoord.xy + fract(iTime * 0.07) * 100.0) - 0.5) * 0.009;
        planetRGB = clamp(planetRGB + grain * inside, 0.0, 1.0);

        vec3 finalRGB = mix(haloRGB, planetRGB, inside);
        float finalAlpha = max(inside, haloAlpha) * uReady;

        gl_FragColor = vec4(clamp(finalRGB, 0.0, 1.0), clamp(finalAlpha, 0.0, 1.0));
      }
    `;
  }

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
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function link(useGrad) {
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, buildFrag(useGrad));
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      return p;
    }

    const canGrad = Boolean(gl.getExtension("OES_standard_derivatives") && gl.getExtension("EXT_shader_texture_lod"));
    const prog = (canGrad ? link(true) : null) || link(false);
    if (!prog) return;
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
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([32, 34, 38, 255]));

    let texReady = false;
    let readyVal = 0;

    const aniso = gl.getExtension("EXT_texture_filter_anisotropic") || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    const maxAniso = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4) : 0;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      if (aniso && maxAniso > 1) {
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
      }
      texReady = true;
      wake();
    };
    img.src = "/planet-jupiter-4k.webp";

    let width = 0, height = 0;
    let rectLeft = 0, rectTop = 0, rectWidth = 1, rectHeight = 1;

    function measure() {
      // Full Retina 2x DPR for crisp real 4K spacecraft detail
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
      const R = isMobile ? Math.max(1.12, aspect * 1.48) : 1.26;
      const cy = isMobile ? -R - 0.15 : -1.40;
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

    hero.addEventListener("touchend", function () {
      lastInteractionTime = performance.now();
      targetHover = 0.0;
      targetMouseActive = 0.0;
      wake();
    }, { passive: true });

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
      if (shouldRun()) wake();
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

      const isAnimatingHover =
        Math.abs(targetHover - currentHover) > 0.002 ||
        Math.abs(targetMouseActive - curMouseActive) > 0.004 ||
        currentHover > 0.005;
      const recentlyInteracted = (now - lastInteractionTime) < 2500 || readyVal < 1.0;
      const minInterval = (isAnimatingHover || recentlyInteracted) ? 0 : 41;

      if (minInterval > 0 && (now - lastDrawTime) < minInterval) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDrawTime = now;

      const t = (now - startTime) * 0.001;
      if (texReady && readyVal < 1.0) {
        readyVal = Math.min(1.0, readyVal + 0.07);
      }

      const hoverLerp = targetHover > currentHover ? 0.085 : 0.055;
      currentHover += (targetHover - currentHover) * hoverLerp;
      curMouseX += (mouseX - curMouseX) * 0.09;
      curMouseY += (mouseY - curMouseY) * 0.09;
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
