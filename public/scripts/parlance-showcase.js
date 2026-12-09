(function () {
  "use strict";

  const DEG = Math.PI / 180;
  const TURN = Math.PI * 2;
  const AXIAL_TILT = 23.44 * DEG;
  const CAMERA_DISTANCE = 42164 / 6371;
  const CAMERA_K = Math.sqrt(CAMERA_DISTANCE * CAMERA_DISTANCE - 1);
  const EARTH_ANGLE = Math.asin(1 / CAMERA_DISTANCE);
  const SUN_RADIUS = (CAMERA_K * (0.2666 * DEG)) / Math.pow(Math.cos(EARTH_ANGLE), 2);
  const SUNRISE_AZIMUTH = 55;

  const AIR = {
    top: 0.085,
    rayleighHeight: 0.014,
    mieHeight: 0.006,
    rayleighDepth: [0.046, 0.108, 0.265],
    mieDepth: 0.02,
    mieExtinction: 1.1
  };

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function smooth(from, to, v) {
    const t = clamp01((v - from) / (to - from));
    return t * t * (3 - 2 * t);
  }

  function sunDirection(phase, azimuth) {
    const s = Math.sin(phase);
    return [s * Math.cos(azimuth), s * Math.sin(azimuth), -Math.cos(phase)];
  }

  function phaseAtLimbDistance(rho) {
    return Math.atan(rho / CAMERA_K);
  }

  function sunAngles(v) {
    return {
      phase: Math.acos(Math.min(1, Math.max(-1, -v[2]))),
      azimuth: Math.atan2(v[1], v[0])
    };
  }

  function toView(e, lon, lat) {
    const cg = Math.cos(lon), sg = Math.sin(lon);
    const px = e[0] * cg - e[2] * sg;
    const pz = e[0] * sg + e[2] * cg;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    return [px, e[1] * cl - pz * sl, e[1] * sl + pz * cl];
  }

  function toEarth(v, lon, lat) {
    const cl = Math.cos(lat), sl = Math.sin(lat);
    const py = v[1] * cl + v[2] * sl;
    const pz = -v[1] * sl + v[2] * cl;
    const cg = Math.cos(lon), sg = Math.sin(lon);
    return [v[0] * cg + pz * sg, py, -v[0] * sg + pz * cg];
  }

  function viewToEarthMatrix(lon, lat, out) {
    const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let i = 0; i < 3; i++) {
      const e = toEarth(axes[i], lon, lat);
      out[i * 3] = e[0];
      out[i * 3 + 1] = e[1];
      out[i * 3 + 2] = e[2];
    }
    return out;
  }

  function sunAtHour(hour, lat, decl) {
    const sunLon = Math.PI - hour;
    const c = Math.cos(decl);
    return toView([c * Math.sin(sunLon), Math.sin(decl), c * Math.cos(sunLon)], 0, lat);
  }

  function hourFromSun(v, lat) {
    const e = toEarth(v, 0, lat);
    const decl = Math.asin(Math.max(-1, Math.min(1, e[1])));
    const lon = Math.atan2(e[0], e[2]);
    const hour = Math.PI - lon;
    return { hour: hour - TURN * Math.floor(hour / TURN), decl };
  }

  function grazingLight(b) {
    if (b < 1) return [0, 0, 0];
    const colR = 2 * Math.sqrt((Math.PI / 2) * (b / AIR.rayleighHeight)) * Math.exp(-(b - 1) / AIR.rayleighHeight);
    const colM = 2 * Math.sqrt((Math.PI / 2) * (b / AIR.mieHeight)) * Math.exp(-(b - 1) / AIR.mieHeight) * AIR.mieDepth * AIR.mieExtinction;
    return AIR.rayleighDepth.map(function (d) { return Math.exp(-d * colR - colM); });
  }

  function sunOnScreen(sun) {
    if (sun[2] > -0.02) return { x: 0, y: 0, inFrame: false, visible: 0, tint: [1, 1, 1] };
    const w = CAMERA_K / -sun[2];
    const x = sun[0] * w;
    const y = sun[1] * w;
    const rho = Math.hypot(x, y);
    const h = Math.max(-1, Math.min(1, (rho - 1) / SUN_RADIUS));
    const visible = Math.min(1, Math.max(0, 0.5 + (h * Math.sqrt(Math.max(0, 1 - h * h)) + Math.asin(h)) / Math.PI));
    const seen = Math.max(rho, 1) + SUN_RADIUS * 0.5 * (1 - visible);
    const b = (CAMERA_DISTANCE * seen) / Math.sqrt(seen * seen + CAMERA_K * CAMERA_K);
    return { x, y, inFrame: true, visible, tint: grazingLight(Math.max(b, 1)) };
  }

  const FIRST_LIGHT = sunDirection(phaseAtLimbDistance(1 + SUN_RADIUS * 0.85), SUNRISE_AZIMUTH * DEG);
  const FIRST_LIGHT_HOUR = 5.3 * DEG;

  const PLACES = {
    es: { lon: -46, lat: 20, label: "ES", name: "Spanish", native: "Español", scene: "Café Role-Play", phrase: "Un café con leche, por favor.", gloss: "A coffee with milk, please.", note: "Spanish (Español) · Café Role-Play" },
    fr: { lon: -4,  lat: 30, label: "FR", name: "French", native: "Français", scene: "Ordering & Etiquette", phrase: "Un café crème, s\u2019il vous plaît.", gloss: "A coffee with cream, please.", note: "French (Français) · Everyday Dialogue" },
    ja: { lon: 132, lat: 30, label: "JA", name: "Japanese", native: "日本語", scene: "Script + Romaji", phrase: "カフェオレを一つお願いします。", gloss: "Kafe ore o hitotsu onegaishimasu.", note: "Japanese (日本語) · Script + Reading" },
    hi: { lon: 76,  lat: 21, label: "HI", name: "Hindi", native: "हिन्दी", scene: "Devanagari + Hinglish", phrase: "एक दूध वाली कॉफ़ी दीजिए।", gloss: "Ek doodh wali coffee dijiye.", note: "Hindi (हिन्दी) · + Hinglish UI" },
    de: { lon: 9,   lat: 30, label: "DE", name: "German", native: "Deutsch", scene: "Travel & Work", phrase: "Einen Kaffee mit Milch, bitte.", gloss: "A coffee with milk, please.", note: "German (Deutsch) · Workplace & Travel" },
    it: { lon: 12,  lat: 30, label: "IT", name: "Italian", native: "Italiano", scene: "City Conversation", phrase: "Un caffellatte, per favore.", gloss: "A coffee with milk, please.", note: "Italian (Italiano) · Street Dialogue" },
    pt: { lon: -30, lat: 6,  label: "PT", name: "Portuguese", native: "Português", scene: "Spoken Nuance", phrase: "Um café com leite, por favor.", gloss: "A coffee with milk, please.", note: "Portuguese (Português) · Natural Tone" },
    en: { lon: -52, lat: 30, label: "EN", name: "English", native: "English", scene: "Interview & Pitch", phrase: "Could we speak a bit more slowly?", gloss: "Real-world dialogue · A1 to C1 polish", note: "English · Interview & Pitch Prep" }
  };

  const LANG_KEYS = Object.keys(PLACES);
  const LANG_VIEW = {};
  for (let i = 0; i < LANG_KEYS.length; i++) {
    const code = LANG_KEYS[i];
    const p = PLACES[code];
    const lat = p.lat * DEG;
    const h = hourFromSun(FIRST_LIGHT, lat);
    LANG_VIEW[code] = { lon: p.lon * DEG, lat, hour: h.hour, decl: h.decl };
  }

  // Sun clock table
  const PACE = { LIMB: 0.45, NEAR: 1.15, NOON: 4.8, FAST: 10.5 };
  const STEP = 0.35 * DEG;
  const CLOCK = [0];
  (function buildClock() {
    const steps = Math.round(TURN / STEP);
    for (let i = 0; i < steps; i++) {
      const hr = FIRST_LIGHT_HOUR + (i + 0.5) * STEP;
      const wrapped = hr - TURN * Math.round(hr / TURN);
      const fromMidnight = Math.abs(wrapped) / DEG;
      let speed = mix(PACE.FAST, PACE.NOON, smooth(140, 166, fromMidnight));
      speed = mix(speed, PACE.NEAR, 1 - smooth(18, 46, fromMidnight));
      speed = mix(speed, PACE.LIMB, Math.exp(-Math.pow((fromMidnight - 5.4) / 2.2, 2)));
      CLOCK.push(CLOCK[i] + STEP / (speed * DEG));
    }
  })();
  const DAY_SECONDS = CLOCK[CLOCK.length - 1];

  function turnedSince(seconds) {
    const days = Math.floor(seconds / DAY_SECONDS);
    const rest = seconds - days * DAY_SECONDS;
    let low = 0, high = CLOCK.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (CLOCK[mid] <= rest) low = mid;
      else high = mid;
    }
    const part = (rest - CLOCK[low]) / Math.max(1e-6, CLOCK[high] - CLOCK[low]);
    return days * TURN + (low + part) * STEP;
  }

  function f(n) {
    const s = Number(n).toPrecision(8);
    return s.includes(".") || s.includes("e") ? s : s + ".0";
  }

  function buildFragShader(gradients) {
    const extensions = gradients
      ? "#extension GL_OES_standard_derivatives : enable\n#extension GL_EXT_shader_texture_lod : enable\n"
      : "";
    const samplerFn = gradients
      ? [
          "vec2 gUvDx; vec2 gUvDy;",
          "void prepareSample(vec2 uv) {",
          "  gUvDx = dFdx(uv); gUvDy = dFdy(uv);",
          "  if (gUvDx.x > 0.5) gUvDx.x -= 1.0; if (gUvDx.x < -0.5) gUvDx.x += 1.0;",
          "  if (gUvDy.x > 0.5) gUvDy.x -= 1.0; if (gUvDy.x < -0.5) gUvDy.x += 1.0;",
          "}",
          "vec4 sampleSphere(sampler2D tex, vec2 uv) { return texture2DGradEXT(tex, uv, gUvDx, gUvDy); }"
        ].join("\n")
      : [
          "void prepareSample(vec2 uv) {}",
          "vec4 sampleSphere(sampler2D tex, vec2 uv) { return texture2D(tex, uv); }"
        ].join("\n");

    const [tauR, tauG, tauB] = AIR.rayleighDepth;

    return [
      extensions,
      "precision highp float;",
      "const float PI = 3.14159265359;",
      "const float TAU = 6.28318530718;",
      "const float CAM_D = " + f(CAMERA_DISTANCE) + ";",
      "const float CAM_K = " + f(CAMERA_K) + ";",
      "const float AIR_TOP_1 = " + f(AIR.top) + ";",
      "const float HR_1 = " + f(AIR.rayleighHeight) + ";",
      "const float HM_1 = " + f(AIR.mieHeight) + ";",
      "const vec3 TAU_R = vec3(" + f(tauR) + ", " + f(tauG) + ", " + f(tauB) + ");",
      "const float TAU_M = " + f(AIR.mieDepth) + ";",
      "const float TAU_MX = " + f(AIR.mieDepth * AIR.mieExtinction) + ";",
      "const float SUN_POWER = 15.0;",
      "uniform vec3 uOrb;",
      "uniform float uTime;",
      "uniform mat3 uToEarth;",
      "uniform float uCloudShift;",
      "uniform vec3 uSun;",
      "uniform vec4 uSunDisc;",
      "uniform vec3 uSunTint;",
      "uniform vec4 uGlare;",
      "uniform vec4 uLook;",
      "uniform vec3 uGlow;",
      "uniform vec2 uAir;",
      "uniform sampler2D uDay;",
      "uniform sampler2D uNight;",
      "uniform sampler2D uAux;",
      "uniform sampler2D uClouds;",
      "#define HR (HR_1 * uAir.y)",
      "#define HM (HM_1 * uAir.y)",
      "#define AIR_TOP (1.0 + AIR_TOP_1 * uAir.y)",
      "float hash12(vec2 p) {",
      "  vec3 p3 = fract(vec3(p.xyx) * 0.1031);",
      "  p3 += dot(p3, p3.yzx + 33.33);",
      "  return fract((p3.x + p3.y) * p3.z);",
      "}",
      "vec2 hash22(vec2 p) {",
      "  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));",
      "  p3 += dot(p3, p3.yzx + 33.33);",
      "  return fract((p3.xx + p3.yz) * p3.zy);",
      "}",
      "float max3(vec3 v) { return max(v.r, max(v.g, v.b)); }",
      "vec2 sphereUV(vec3 e) {",
      "  return vec2(0.5 + atan(e.x, e.z) / TAU, 0.5 - asin(clamp(e.y, -1.0, 1.0)) / PI);",
      "}",
      samplerFn,
      "float chapman(float x, float c) {",
      "  float k = sqrt(1.5707963 * x);",
      "  if (c >= 0.0) return k / ((k - 1.0) * c + 1.0);",
      "  float sn = sqrt(max(1.0 - c * c, 0.0));",
      "  return 2.0 * k * sqrt(sn) * exp(min(x - x * sn, 30.0)) - k / (1.0 - (k - 1.0) * c);",
      "}",
      "float phaseRayleigh(float mu) { return 0.0596831 * (1.0 + mu * mu); }",
      "float phaseMie(float mu) {",
      "  const float g = 0.88; float g2 = g * g;",
      "  return 0.1193662 * ((1.0 - g2) * (1.0 + mu * mu)) / ((2.0 + g2) * pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5));",
      "}",
      "vec3 sunlightAt(float r, float c, vec2 dens) {",
      "  vec3 light = exp(-TAU_R * (dens.x * chapman(r / HR, c)) - TAU_MX * (dens.y * chapman(r / HM, c)));",
      "  if (c < 0.0) light *= smoothstep(0.9965, 1.0035, r * sqrt(max(1.0 - c * c, 0.0)));",
      "  return light;",
      "}",
      "vec3 sunlightOnGround(float c) { return sunlightAt(1.0, c, vec2(1.0)); }",
      "vec3 airLight(float bImp2, float pmS, float mu, float s0, float s1, float steps, out vec3 through) {",
      "  float ds = (s1 - s0) / steps; vec2 column = vec2(0.0); vec3 sumR = vec3(0.0); vec3 sumM = vec3(0.0);",
      "  for (int i = 0; i < 12; i++) {",
      "    if (float(i) >= steps) break;",
      "    float s = s0 + (float(i) + 0.5) * ds;",
      "    float r = sqrt(bImp2 + s * s);",
      "    vec2 dens = exp(-max(r - 1.0, 0.0) / vec2(HR, HM));",
      "    column += dens * (0.5 * ds);",
      "    vec3 light = sunlightAt(r, (pmS + s * mu) / r, dens);",
      "    light *= exp(-(TAU_R / HR) * column.x - (TAU_MX / HM) * column.y);",
      "    sumR += light * (dens.x * ds); sumM += light * (dens.y * ds);",
      "    column += dens * (0.5 * ds);",
      "  }",
      "  through = exp(-(TAU_R / HR) * column.x - (TAU_MX / HM) * column.y);",
      "  return SUN_POWER * ((TAU_R / HR) * phaseRayleigh(mu) * sumR + (TAU_M / HM) * phaseMie(mu) * sumM);",
      "}",
      "vec3 groundLight(vec3 n, vec2 uv) {",
      "  vec3 e = uToEarth * n;",
      "  vec3 dayTex = sampleSphere(uDay, uv).rgb;",
      "  vec3 nightTex = sampleSphere(uNight, uv).rgb;",
      "  vec3 auxTex = sampleSphere(uAux, uv).rgb;",
      "  float water = auxTex.b; float ready = uLook.x;",
      "  vec2 texel = vec2(1.0 / 4096.0, 1.0 / 2048.0);",
      "  vec3 nightBlur = (sampleSphere(uNight, uv + vec2(texel.x, 0.0)).rgb + sampleSphere(uNight, uv - vec2(texel.x, 0.0)).rgb + sampleSphere(uNight, uv + vec2(0.0, texel.y)).rgb + sampleSphere(uNight, uv - vec2(0.0, texel.y)).rgb) * 0.25;",
      "  vec2 slope = (auxTex.rg - 0.5) * 2.0;",
      "  vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0001), e));",
      "  vec3 north = cross(e, east);",
      "  vec3 reliefN = normalize(normalize(e + (east * slope.x + north * slope.y) * (0.78 * (1.0 - water))) * uToEarth);",
      "  vec2 uvCloud = vec2(uv.x - uCloudShift, uv.y);",
      "  float clouds = smoothstep(0.18, 0.90, sampleSphere(uClouds, uvCloud).r) * 0.34 * ready;",
      "  float cloudShadow = smoothstep(0.24, 0.90, sampleSphere(uClouds, uvCloud + vec2(-0.0038, 0.0018)).r) * 0.20 * ready;",
      "  float sunUp = dot(n, uSun);",
      "  vec3 before = mix(vec3(0.02, 0.14, 0.36), vec3(0.06, 0.28, 0.58), smoothstep(-0.3, 0.8, sunUp));",
      "  vec3 albedo = mix(before, dayTex, ready);",
      "  vec3 sea = albedo * vec3(0.88, 1.06, 1.24);",
      "  vec3 land = pow(max(albedo, vec3(0.0)), vec3(0.88)) * vec3(1.10, 1.10, 1.02);",
      "  vec3 surface = mix(land, sea, water) * (1.0 - cloudShadow);",
      "  vec3 sunCol = sunlightOnGround(max(sunUp, 0.0));",
      "  float day = smoothstep(-0.10, 0.22, sunUp);",
      "  float diffuse = max(dot(reliefN, uSun), 0.0);",
      "  vec3 halfway = normalize(uSun + vec3(0.0, 0.0, 1.0));",
      "  float nh = max(dot(n, halfway), 0.0);",
      "  vec3 glint = vec3(0.78, 0.94, 1.0) * (pow(nh, 120.0) * 0.44 + pow(nh, 22.0) * 0.16) * water * (1.0 - clouds * 2.1);",
      "  vec3 lit = surface * (0.09 + 1.26 * pow(diffuse, 0.72) * mix(vec3(1.0), sunCol, 0.80)) + glint * sunCol;",
      "  float moon = uLook.w * (0.64 + 0.42 * max(-sunUp, 0.0));",
      "  vec3 darkLand = (surface * 0.58 + 0.075) * vec3(0.18, 0.25, 0.44);",
      "  vec3 darkSea = surface * vec3(0.024, 0.048, 0.12) + vec3(0.002, 0.006, 0.016);",
      "  vec3 dark = mix(darkLand, darkSea, water) * moon;",
      "  vec3 rgb = mix(dark, lit, day);",
      "  float dusk = exp(-pow((sunUp + 0.015) * 9.0, 2.0));",
      "  rgb += vec3(0.64, 0.30, 0.15) * dusk * (0.16 + 0.18 * clouds) * (1.0 - water * 0.35);",
      "  vec3 cloudCol = mix(vec3(0.04, 0.06, 0.14) * moon * 1.5, vec3(0.97, 0.99, 1.0) * mix(vec3(1.0), sunCol, 0.65), smoothstep(-0.14, 0.30, sunUp));",
      "  cloudCol += vec3(0.88, 0.48, 0.26) * dusk * 0.24;",
      "  rgb = mix(rgb, cloudCol, clouds);",
      "  float night = smoothstep(0.08, -0.16, sunUp);",
      "  vec3 cityCore = pow(max(nightTex, vec3(0.0)), vec3(0.85)) * vec3(1.26, 1.04, 0.68) * 1.62;",
      "  vec3 cityHalo = nightBlur * vec3(1.0, 0.66, 0.24) * 0.48;",
      "  rgb += (cityCore + cityHalo) * night * clamp(1.0 - clouds * 1.8, 0.30, 1.0) * ready * uLook.z;",
      "  return max(vec3(0.0), rgb);",
      "}",
      "vec4 orbitView(vec2 px) {",
      "  vec2 q = (px - uOrb.xy) / uOrb.z;",
      "  float r2 = dot(q, q); float d = sqrt(r2);",
      "  float airTop2 = AIR_TOP * AIR_TOP;",
      "  float l2 = r2 + CAM_K * CAM_K;",
      "  float bImp2 = CAM_D * CAM_D * r2 / l2;",
      "  if (d > 1.04 && bImp2 >= airTop2 * 1.35) return vec4(0.0);",
      "  vec2 qc = q * min(1.0, 0.9996 / max(d, 1e-5));",
      "  float r2c = dot(qc, qc); float l2c = r2c + CAM_K * CAM_K;",
      "  vec3 rdc = vec3(qc, -CAM_K) * inversesqrt(l2c);",
      "  vec3 pmc = (CAM_D / l2c) * vec3(CAM_K * qc, r2c);",
      "  vec3 n = normalize(pmc - rdc * sqrt(max(1.0 - CAM_D * CAM_D * r2c / l2c, 0.0)));",
      "  vec2 uv = sphereUV(uToEarth * n);",
      "  prepareSample(uv);",
      "  vec3 rd = vec3(q, -CAM_K) * inversesqrt(l2);",
      "  vec3 pm = (CAM_D / l2) * vec3(CAM_K * q, r2);",
      "  float mu = dot(rd, uSun); float pmS = dot(pm, uSun);",
      "  float aa = max(0.0020 * uAir.y, 1.0 / max(uOrb.z, 1.0));",
      "  float body = 1.0 - smoothstep(1.0 - aa, 1.0 + aa * 0.55, d);",
      "  float sT = sqrt(max(airTop2 - bImp2, 0.0));",
      "  vec3 outside = vec3(0.0); float outsideCover = 0.0;",
      "  if (body < 0.999) {",
      "    vec3 through = vec3(1.0); vec3 air = vec3(0.0);",
      "    float b = sqrt(bImp2); float up = max(b - 1.0, 0.0) / uAir.y;",
      "    if (bImp2 < airTop2) {",
      "      float bb = max(bImp2, 1.0);",
      "      air = airLight(bb, pmS, mu, -sT, sT, 10.0, through);",
      "      float glow = exp(-pow((up - 0.0205) / 0.0058, 2.0));",
      "      air += uGlow * glow * 0.45;",
      "    }",
      "    float veil = exp(-up * 22.0) * 0.30 + exp(-up * 8.5) * 0.058 + exp(-up * 4.0) * 0.016;",
      "    float veilLit = sunlightAt(max(b, 1.0), pmS / max(b, 1.0), vec2(0.0)).g;",
      "    air += vec3(0.18, 0.54, 1.0) * (veil * veilLit * (0.60 + 0.40 * (1.0 + mu * mu)));",
      "    vec3 sun = vec3(0.0);",
      "    if (uSunDisc.w > 0.0) {",
      "      float ds = length(q - uSunDisc.xy) / uSunDisc.z;",
      "      if (ds < 1.25) {",
      "        float edge = 1.0 - smoothstep(1.0 - 1.6 / max(uSunDisc.z * uOrb.z, 1.0), 1.0, ds);",
      "        float limbDark = 0.55 + 0.45 * sqrt(max(1.0 - ds * ds, 0.0));",
      "        sun = vec3(1.0, 0.97, 0.92) * 9.0 * edge * limbDark;",
      "      }",
      "    }",
      "    outside = sun * through + air * uAir.x;",
      "    outsideCover = clamp(max(max3(outside) * 1.15, 1.0 - dot(through, vec3(0.3333))), 0.0, 1.0);",
      "  }",
      "  vec3 planet = vec3(0.0);",
      "  if (body > 0.001) {",
      "    float bb = min(bImp2, 1.0); float sG = sqrt(1.0 - bb);",
      "    vec3 ground = groundLight(n, uv);",
      "    float sunUp = dot(n, uSun); float stGround = sqrt(max(airTop2 - bb, 0.0));",
      "    vec3 through = vec3(1.0); vec3 air = vec3(0.0);",
      "    if (sunUp > -0.46) {",
      "      air = airLight(bb, pmS, mu, -stGround, -sG, 6.0, through);",
      "    } else {",
      "      float cosView = clamp(dot(n, -rd), 0.0, 1.0);",
      "      through = exp(-TAU_R * chapman(1.0 / HR, cosView) - TAU_MX * chapman(1.0 / HM, cosView));",
      "    }",
      "    float haze = mix(0.26, 1.0, smoothstep(0.55, 1.0, bb));",
      "    planet = ground * pow(through, vec3(haze)) + air * (haze * uAir.x);",
      "    planet += uGlow * exp(-pow((1.0 - sqrt(bb)) / (0.012 * uAir.y), 2.0)) * (0.12 * uAir.x);",
      "    planet = max(vec3(0.0), planet);",
      "  }",
      "  vec3 rgb = mix(outside, planet, body);",
      "  return vec4(rgb, mix(outsideCover, 1.0, body));",
      "}",
      "vec3 lensGlare(vec2 px) {",
      "  if (uSunDisc.w <= 0.0 || uGlare.y <= 0.0) return vec3(0.0);",
      "  vec2 v = px - (uOrb.xy + uSunDisc.xy * uOrb.z);",
      "  float dist = length(v) / uGlare.x; if (dist > 3.2) return vec3(0.0);",
      "  float power = uSunDisc.w * uGlare.y;",
      "  float clear = smoothstep(0.30, 0.96, uSunTint.b);",
      "  float core = exp(-dist * dist * 520.0) * 3.4 + exp(-dist * dist * 78.0) * 1.25;",
      "  float body = exp(-dist * dist * 11.0) * 0.56;",
      "  float skirt = exp(-dist * 2.7) * 0.26 + exp(-dist * 1.5) * 0.05;",
      "  float overPlanet = 1.0 - smoothstep(0.98, 1.02, length(px - uOrb.xy) / uOrb.z);",
      "  vec3 warm = mix(vec3(1.0, 0.90, 0.74), vec3(1.0, 0.50, 0.22), smoothstep(0.02, 0.26, dist));",
      "  warm = mix(warm, mix(vec3(1.0, 0.98, 0.95), vec3(0.80, 0.88, 1.0), smoothstep(0.04, 0.5, dist)), clear);",
      "  vec3 ember = mix(vec3(1.0, 0.36, 0.14), vec3(0.62, 0.10, 0.06), smoothstep(0.2, 1.2, dist));",
      "  vec3 rose = mix(vec3(1.0, 0.34, 0.46), vec3(0.44, 0.22, 0.92), smoothstep(0.18, 0.95, dist));",
      "  vec3 outer = mix(mix(ember, rose * 1.35, overPlanet), vec3(0.30, 0.42, 0.78), clear);",
      "  vec3 glare = vec3(1.0, 0.96, 0.90) * core + warm * body + mix(warm, outer, smoothstep(0.08, 0.42, dist)) * skirt * (1.0 - 0.35 * clear);",
      "  float along = dot(v, uGlare.zw) / uGlare.x;",
      "  float across = abs(dot(v, vec2(-uGlare.w, uGlare.z))) / uGlare.x;",
      "  float streak = exp(-across * 260.0) / (1.0 + along * along * 5.5) * 0.34 + exp(-across * 1100.0) * exp(-abs(along) * 1.25) * 0.85;",
      "  glare += mix(vec3(1.0, 0.34, 0.16), vec3(0.62, 0.78, 1.0), clear) * streak;",
      "  float angle = atan(v.y, v.x);",
      "  float rays = pow(max(0.0, sin(angle * 9.0 + sin(angle * 4.0 + 1.3) * 1.7)), 14.0) + 0.6 * pow(max(0.0, sin(angle * 23.0 + 0.7)), 22.0);",
      "  glare += mix(vec3(1.0, 0.72, 0.46), vec3(1.0, 0.98, 0.96), clear) * rays * exp(-dist * 9.0) * 0.20;",
      "  return glare * mix(vec3(1.0), uSunTint, smoothstep(0.0, 0.16, dist) * 0.85 + 0.15) * power;",
      "}",
      "vec3 rollOff(vec3 c) {",
      "  const float knee = 0.72;",
      "  vec3 over = max(c - knee, vec3(0.0));",
      "  return min(c, vec3(knee)) + (1.0 - knee) * (1.0 - exp(-over / (1.0 - knee)));",
      "}",
      "void main() {",
      "  vec2 px = gl_FragCoord.xy;",
      "  vec4 view = orbitView(px);",
      "  vec3 rgb = rollOff(view.rgb + lensGlare(px));",
      "  vec3 bg = vec3(0.025, 0.032, 0.056) * clamp(1.0 - length((px - uOrb.xy) / (uOrb.z * 2.5)), 0.0, 1.0);",
      "  float cover = clamp(max(view.a, max3(rgb)), 0.0, 1.0);",
      "  vec3 col = mix(bg, rgb, cover);",
      "  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);",
      "}"
    ].join("\n");
  }

  function initParlanceShowcase() {
    const canvas = document.getElementById("parlance-showcase-canvas");
    if (!canvas) return;

    const bgWrap = canvas.closest(".parlance-bg-wrap") || canvas.parentElement;
    const bgItem = canvas.closest("[data-layered-slider-bg]");
    const ringsEl = bgWrap ? bgWrap.querySelector(".parlance-rings") : null;
    const washEl = bgWrap ? bgWrap.querySelector(".parlance-wash") : null;
    const specEl = document.querySelector(".parlance-spec");
    const langBtns = document.querySelectorAll("[data-parlance-lang]");
    const phraseEl = document.getElementById("parlance-live-phrase");
    const glossEl = document.getElementById("parlance-live-gloss");
    const regionEl = document.getElementById("parlance-live-region");

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "default" });
    if (!gl) return;

    const VERT_SRC = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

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
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, buildFragShader(useGrad));
      if (!vs || !fs) return null;
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.deleteProgram(prog);
        return null;
      }
      return prog;
    }

    const canGrad = Boolean(gl.getExtension("OES_standard_derivatives") && gl.getExtension("EXT_shader_texture_lod"));
    const prog = (canGrad ? link(true) : null) || link(false);
    if (!prog) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pLoc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(pLoc);
    gl.vertexAttribPointer(pLoc, 2, gl.FLOAT, false, 0, 0);

    const names = ["uOrb", "uTime", "uToEarth", "uCloudShift", "uSun", "uSunDisc", "uSunTint", "uGlare", "uLook", "uGlow", "uAir", "uDay", "uNight", "uAux", "uClouds"];
    const uni = {};
    for (let i = 0; i < names.length; i++) uni[names[i]] = gl.getUniformLocation(prog, names[i]);

    // Texture slots 0..3 with safe instant placeholders until Slide 02 triggers lazy load
    const SLOTS = {
      day: { unit: 0, def: [14, 52, 118, 255] },
      night: { unit: 1, def: [0, 0, 0, 255] },
      aux: { unit: 2, def: [128, 128, 255, 255] },
      clouds: { unit: 3, def: [0, 0, 0, 255] }
    };
    const textures = {};
    const anisotropic =
      gl.getExtension("EXT_texture_filter_anisotropic") ||
      gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
    const maxAniso = anisotropic ? Math.min(8, gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4) : 0;

    Object.keys(SLOTS).forEach(function (k) {
      const cfg = SLOTS[k];
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + cfg.unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(cfg.def));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      textures[k] = tex;
    });

    gl.uniform1i(uni.uDay, 0);
    gl.uniform1i(uni.uNight, 1);
    gl.uniform1i(uni.uAux, 2);
    gl.uniform1i(uni.uClouds, 3);

    let texStarted = false;
    let mapReadyVal = 0;
    let targetMapReady = 0;

    function loadEarthMapsOnce() {
      if (texStarted) return;
      texStarted = true;
      const urls = {
        night: "/parlance-earth/night.webp",
        day: "/parlance-earth/day.webp",
        aux: "/parlance-earth/aux.webp",
        clouds: "/parlance-earth/clouds.webp"
      };
      Object.keys(urls).forEach(function (slot) {
        const uploadBitmap = function (bmpOrImg) {
          const cfg = SLOTS[slot];
          gl.activeTexture(gl.TEXTURE0 + cfg.unit);
          gl.bindTexture(gl.TEXTURE_2D, textures[slot]);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmpOrImg);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
          if (anisotropic && maxAniso > 1) {
            gl.texParameterf(gl.TEXTURE_2D, anisotropic.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
          }
          if (slot === "day" || slot === "night") {
            targetMapReady = 1;
            wake();
          }
        };

        if (typeof fetch === "function" && typeof createImageBitmap === "function") {
          fetch(urls[slot])
            .then(function (r) { if (!r.ok) throw new Error("map"); return r.blob(); })
            .then(function (blob) { return createImageBitmap(blob); })
            .then(uploadBitmap)
            .catch(function () {});
        } else {
          const img = new Image();
          img.onload = function () { uploadBitmap(img); };
          img.src = urls[slot];
        }
      });
    }

    // State & sizing (crisp 4K globe up to 2x DPR when Slide 02 is active)
    let width = 0, height = 0, cssW = 0, cssH = 0, orbR = 260, cyCss = 440;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      cssW = rect.width || window.innerWidth;
      cssH = rect.height || window.innerHeight;
      const isNarrow = cssW <= 767;
      orbR = isNarrow ? Math.min(cssW * 0.365, cssH * 0.228) : Math.min(cssW * 0.215, cssH * 0.335);
      cyCss = isNarrow ? cssH * 0.405 : cssH * 0.50;

      if (bgWrap) {
        bgWrap.style.setProperty("--parlance-r", orbR.toFixed(1) + "px");
        bgWrap.style.setProperty("--parlance-cy", cyCss.toFixed(1) + "px");
      }

      const w = Math.max(1, Math.floor(cssW * dpr));
      const h = Math.max(1, Math.floor(cssH * dpr));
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

    // Active language meridian selector + phrase switcher
    let activeIdx = 0;
    let targetView = LANG_VIEW[LANG_KEYS[0]];
    let smoothLon = targetView.lon;
    let smoothLat = targetView.lat;
    let smoothHour = targetView.hour;
    let smoothDecl = targetView.decl;
    let lastManualAt = 0;

    function selectLang(code, isManual) {
      const idx = LANG_KEYS.indexOf(code);
      if (idx === -1) return;
      activeIdx = idx;
      if (isManual) lastManualAt = performance.now();
      targetView = LANG_VIEW[code];
      const info = PLACES[code];
      if (phraseEl) phraseEl.textContent = info.phrase;
      if (glossEl) glossEl.textContent = info.gloss;
      if (regionEl) regionEl.textContent = info.note;
      langBtns.forEach(function (btn) {
        btn.classList.toggle("is-on", btn.getAttribute("data-parlance-lang") === code);
      });
      wake();
    }

    langBtns.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        selectLang(btn.getAttribute("data-parlance-lang"), true);
      });
    });

    // Pointer drift + scroll flex
    let ptrX = 0, ptrY = 0, smoothPtrX = 0, smoothPtrY = 0;
    let scrollBoost = 0, lastScrollY = window.scrollY;
    const sliderSection = document.getElementById("hero-slider");

    if (sliderSection) {
      sliderSection.addEventListener("mousemove", function (e) {
        if (!isSlideVisible) return;
        ptrX = ((e.clientX / (cssW || 1)) - 0.5) * 2.0;
        ptrY = ((e.clientY / (cssH || 1)) - 0.5) * 2.0;
        wake();
      }, { passive: true });
    }

    window.addEventListener("scroll", function () {
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      scrollBoost = Math.min(1.0, scrollBoost + dy * 0.008);
      if (bgWrap && washEl) {
        washEl.style.opacity = Math.min(1, 0.52 + scrollBoost * 0.45).toFixed(3);
      }
      if (shouldRun()) wake();
    }, { passive: true });

    // Visibility & Slide-02 gating (0 GPU draw calls unless Slide 02 is visible)
    let isInViewport = false;
    let isSlideVisible = false;
    let rafId = null;
    let lastDrawTime = 0;

    function checkSlideVisible() {
      if (!bgItem) { isSlideVisible = true; return; }
      const op = parseFloat(bgItem.style.opacity);
      isSlideVisible = isNaN(op) ? false : op > 0.02;
      if (bgWrap) bgWrap.classList.toggle("is-active", isSlideVisible && isInViewport && !document.hidden);
      if (ringsEl) ringsEl.classList.toggle("is-active", isSlideVisible && isInViewport && !document.hidden);
    }

    function shouldRun() {
      return !document.hidden && isInViewport && isSlideVisible;
    }

    function wake() {
      checkSlideVisible();
      if (isSlideVisible && (isInViewport || window.scrollY > (cssH || window.innerHeight) * 0.45)) {
        loadEarthMapsOnce();
      }
      if (!rafId && shouldRun()) {
        rafId = requestAnimationFrame(render);
      }
    }

    if (bgItem && typeof MutationObserver !== "undefined") {
      new MutationObserver(wake).observe(bgItem, { attributes: true, attributeFilter: ["style", "data-active"] });
    }

    document.addEventListener("visibilitychange", function () {
      if (shouldRun()) { lastDrawTime = 0; wake(); }
    });

    if (sliderSection && typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(function (entries) {
        isInViewport = entries[0].isIntersecting;
        wake();
      }, { rootMargin: "0px", threshold: 0.02 });
      io.observe(sliderSection);
    } else {
      isInViewport = true;
    }

    const startTime = performance.now();
    let lastFrameAt = startTime;
    let lastAutoCycleAt = startTime;
    const toEarthMat = new Float32Array(9);
    let lastRimCssKey = "";

    function render(now) {
      checkSlideVisible();
      if (!shouldRun()) {
        rafId = null;
        return;
      }

      // Gently cycle languages every 5.2s while idle on Slide 02
      if ((now - lastManualAt) > 8500 && (now - lastAutoCycleAt) > 5200) {
        lastAutoCycleAt = now;
        const nextKey = LANG_KEYS[(activeIdx + 1) % LANG_KEYS.length];
        selectLang(nextKey, false);
      }

      // Boost to 60fps while Earth is slewing/scrolling; cruise at crisp 40fps at rest
      const angleDiff = Math.abs(targetView.lon - smoothLon) + Math.abs(targetView.lat - smoothLat);
      const isActiveMotion = angleDiff > 0.004 || scrollBoost > 0.05 || mapReadyVal < 0.99;
      if (!isActiveMotion && (now - lastDrawTime) < 24) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastDrawTime = now;

      const dt = Math.min(0.1, (now - lastFrameAt) / 1000);
      lastFrameAt = now;
      const t = (now - startTime) * 0.001;

      scrollBoost *= 0.94;
      if (targetMapReady > mapReadyVal) {
        mapReadyVal = Math.min(1, mapReadyVal + dt * 2.5);
      }

      // Exponential glide to target language region
      const slewK = 1 - Math.exp(-dt * 4.4);
      let dLon = targetView.lon - smoothLon;
      while (dLon > Math.PI) dLon -= TURN;
      while (dLon < -Math.PI) dLon += TURN;
      smoothLon += dLon * slewK;
      smoothLat += (targetView.lat - smoothLat) * slewK;
      smoothHour += (targetView.hour - smoothHour) * slewK;
      smoothDecl += (targetView.decl - smoothDecl) * slewK;

      smoothPtrX += (ptrX - smoothPtrX) * 0.08;
      smoothPtrY += (ptrY - smoothPtrY) * 0.08;

      const camLon = smoothLon + smoothPtrX * 0.045;
      const camLat = smoothLat - smoothPtrY * 0.032;
      viewToEarthMatrix(camLon, camLat, toEarthMat);

      // Illuminate vivid morning terminator (~38 deg forward from first light) + smooth solar cycle
      const cycleClock = (38 * DEG) + turnedSince(t * 0.65) + (16 * DEG) * scrollBoost;
      const sunVec = sunAtHour(smoothHour + cycleClock, smoothLat, smoothDecl);
      const screenSun = sunOnScreen(sunVec);
      const angles = sunAngles(sunVec);
      const dpr = width / Math.max(1, cssW);
      const rDev = orbR * dpr;
      const cxDev = width * 0.5;
      const cyDev = height - cyCss * dpr;

      const rho = Math.hypot(screenSun.x, screenSun.y);
      const showSun = screenSun.inFrame && rho > 0.985 && rho < 3.5;
      const glareStrength = showSun ? clamp01(0.45 + 0.55 * screenSun.visible) * (0.95 + 0.35 * scrollBoost) : 0;

      // Update CSS Liquid Glass sunlight rim angle facing the lit hemisphere
      if (specEl) {
        const dirX = screenSun.inFrame ? screenSun.x : sunVec[0];
        const dirY = screenSun.inFrame ? screenSun.y : sunVec[1];
        const sCssX = cssW * 0.5 + dirX * orbR;
        const sCssY = cyCss - dirY * orbR;
        const cardCx = cssW * 0.5;
        const cardCy = cssH * 0.78;
        const degAngle = (Math.atan2(sCssX - cardCx, -(sCssY - cardCy)) / DEG).toFixed(1);
        const litAmt = screenSun.inFrame ? clamp01(0.45 + 0.50 * Math.max(screenSun.visible, 0.4)).toFixed(2) : "0.52";
        const key = degAngle + ":" + litAmt;
        if (key !== lastRimCssKey) {
          lastRimCssKey = key;
          specEl.style.setProperty("--sun-angle", degAngle + "deg");
          specEl.style.setProperty("--sun-lit", litAmt);
        }
      }

      gl.uniform3f(uni.uOrb, cxDev, cyDev, rDev);
      gl.uniform1f(uni.uTime, t);
      gl.uniformMatrix3fv(uni.uToEarth, false, toEarthMat);
      gl.uniform1f(uni.uCloudShift, t * 0.0012);
      gl.uniform3f(uni.uSun, sunVec[0], sunVec[1], sunVec[2]);
      gl.uniform4f(uni.uSunDisc, screenSun.x, screenSun.y, SUN_RADIUS, showSun ? screenSun.visible : 0.0);
      gl.uniform3f(uni.uSunTint, screenSun.tint[0], screenSun.tint[1], screenSun.tint[2]);
      gl.uniform4f(uni.uGlare, rDev * 0.95, glareStrength, Math.cos(angles.azimuth + 0.35), Math.sin(angles.azimuth + 0.35));
      gl.uniform4f(uni.uLook, mapReadyVal, 0.0, 1.0, 1.0);
      gl.uniform3f(uni.uGlow, 0.16, 0.72, 0.94);
      gl.uniform2f(uni.uAir, 1.08 + scrollBoost * 0.22, 1.0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      rafId = requestAnimationFrame(render);
    }

    wake();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initParlanceShowcase);
  } else {
    initParlanceShowcase();
  }
})();
