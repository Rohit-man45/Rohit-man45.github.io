function __auroraOnReady(fn) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn);
  } else {
    fn();
  }
}
// --- SCRIPT 0 (Zero-Idle Power-Optimized Cursor) ---
(function () {
  if (typeof window === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  const root = document.querySelector('[data-cursor-root]');
  const dot = document.querySelector('[data-cursor-dot]');
  const ring = document.querySelector('[data-cursor-ring]');
  const follow = document.querySelector('[data-cursor-follow]');
  if (!root || !dot || !ring || !follow) return;

  const HOVER_SELECTOR = 'a, button, [role="button"], [data-cursor-hover]';

  let mouseX = 0, mouseY = 0;
  let mainX = 0, mainY = 0;
  let followX = 0, followY = 0;
  let started = false;
  let currentTheme = null;
  let rafId = null;

  function wakeCursor() {
    if (!rafId && !document.hidden) {
      rafId = requestAnimationFrame(raf);
    }
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!started) {
      mainX = followX = mouseX;
      mainY = followY = mouseY;
      started = true;
    }

    const target = e.target && e.target.closest ? e.target : null;
    const themedAncestor = target ? target.closest('[data-cursor-theme]') : null;
    if (themedAncestor) {
      const theme = themedAncestor.getAttribute('data-cursor-theme');
      if (theme !== currentTheme) {
        currentTheme = theme;
        root.classList.toggle('theme-dark', theme === 'dark');
        root.classList.toggle('theme-light', theme === 'light');
      }
    }
    wakeCursor();
  }, { passive: true });

  document.addEventListener('mouseover', (e) => {
    if (e.target && e.target.closest && e.target.closest(HOVER_SELECTOR)) root.classList.add('is-hover');
  }, { passive: true });
  document.addEventListener('mouseout', (e) => {
    if (e.target && e.target.closest && e.target.closest(HOVER_SELECTOR)) root.classList.remove('is-hover');
  }, { passive: true });

  function lerp(a, b, n) { return a + (b - a) * n; }

  function raf() {
    if (document.hidden || !started) {
      rafId = null;
      return;
    }

    mainX = lerp(mainX, mouseX, 0.24);
    mainY = lerp(mainY, mouseY, 0.24);
    followX = lerp(followX, mainX, 0.12);
    followY = lerp(followY, mainY, 0.12);

    const mainT = 'translate3d(' + mainX.toFixed(2) + 'px,' + mainY.toFixed(2) + 'px,0) translate(-50%,-50%)';
    dot.style.transform = mainT;
    ring.style.transform = mainT;
    follow.style.transform = 'translate3d(' + followX.toFixed(2) + 'px,' + followY.toFixed(2) + 'px,0) translate(-50%,-50%)';

    const settled =
      Math.abs(mouseX - mainX) < 0.08 &&
      Math.abs(mouseY - mainY) < 0.08 &&
      Math.abs(mainX - followX) < 0.08 &&
      Math.abs(mainY - followY) < 0.08;

    if (settled) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(raf);
  }
})();

// --- SCRIPT 1 (UnicornStudio Power-Aware Ink Engine) ---
(function () {
  function attachPowerManager() {
    const u = window.UnicornStudio;
    if (!u || !u.init) return;

    const initPromise = u.init();
    const bindSceneControl = () => {
      const scenes = u.scenes || [];
      if (!scenes.length) return;
      let lastMoveAt = performance.now();
      const BASE_FPS_DUR = 1000 / 45;
      const IDLE_FPS_DUR = 1000 / 15;

      let idleTimer = null;
      const syncPowerState = () => {
        const offHero = window.scrollY >= window.innerHeight * 0.96;
        const hidden = document.hidden;
        const shouldPause = hidden || offHero;
        const isIdle = (performance.now() - lastMoveAt) > 4500;
        for (let i = 0; i < scenes.length; i++) {
          const s = scenes[i];
          if (!s || s.destroyed) continue;
          const wasPaused = s.paused;
          s.paused = shouldPause;
          s.frameDuration = isIdle ? IDLE_FPS_DUR : BASE_FPS_DUR;
          if (wasPaused && !shouldPause) {
            lastMoveAt = performance.now();
            s.frameDuration = BASE_FPS_DUR;
            s.lastTime = 0;
            if (typeof s.renderFrame === 'function') {
              try { s.renderFrame(); } catch (_) {}
            }
          }
        }
        if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
        if (!shouldPause && !isIdle) {
          idleTimer = setTimeout(syncPowerState, Math.max(120, 4550 - (performance.now() - lastMoveAt)));
        }
      };

      window.addEventListener('mousemove', () => {
        lastMoveAt = performance.now();
        syncPowerState();
      }, { passive: true });
      window.addEventListener('scroll', syncPowerState, { passive: true });
      document.addEventListener('visibilitychange', syncPowerState);
      syncPowerState();
    };

    if (initPromise && typeof initPromise.then === 'function') {
      initPromise.then(bindSceneControl).catch(() => {});
    } else {
      setTimeout(bindSceneControl, 600);
    }
  }

  __auroraOnReady(attachPowerManager);
})();

// --- SCRIPT 2 (Power-Aware Live IST Clock) ---
function initDynamicCurrentTime() {
  const defaultTimezone = "Asia/Kolkata";
  const timeElements = document.querySelectorAll('[data-current-time]');
  if (!timeElements.length) return;

  const formatters = new Map();
  const getFormatter = (tz) => {
    if (!formatters.has(tz)) {
      formatters.set(tz, new Intl.DateTimeFormat([], {
        timeZone: tz,
        timeZoneName: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }));
    }
    return formatters.get(tz);
  };

  const updateTime = () => {
    if (document.hidden) return;
    const now = new Date();
    timeElements.forEach((element) => {
      const timezone = element.getAttribute('data-current-time') || defaultTimezone;
      const formattedDateTime = getFormatter(timezone).format(now);
      const match = formattedDateTime.match(/(\d+):(\d+):(\d+)\s*([\w+:-]+)/);
      if (match) {
        const hoursElem = element.querySelector('[data-current-time-hours]');
        const minutesElem = element.querySelector('[data-current-time-minutes]');
        const secondsElem = element.querySelector('[data-current-time-seconds]');
        const timezoneElem = element.querySelector('[data-current-time-timezone]');
        if (hoursElem) hoursElem.textContent = match[1];
        if (minutesElem) minutesElem.textContent = match[2];
        if (secondsElem) secondsElem.textContent = match[3];
        if (timezoneElem) timezoneElem.textContent = match[4];
      }
    });
  };

  updateTime();
  setInterval(updateTime, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateTime();
  });
}

// Initialize Dynamic Current Time
__auroraOnReady(() => {
  initDynamicCurrentTime();
});

// --- SCRIPT 3 ---
// Lenis
const lenis = new Lenis({
  autoRaf: true,
});
if (typeof ScrollTrigger !== 'undefined' && lenis.on) {
  lenis.on('scroll', ScrollTrigger.update);
}

// --- SCRIPT 4 ---
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

function initDrawPathOnScroll() {
  const mm = gsap.matchMedia();
  const wrappers = document.querySelectorAll("[data-draw-scroll-wrap]");

  mm.add(
    {
      isDesktop: "(min-width: 768px)",
      isMobile: "(max-width: 767px)"
    },
    (context) => {
      const { isDesktop, isMobile } = context.conditions;

      wrappers.forEach((wrap) => {
        // Kill any previous timeline for this wrapper
        if (wrap._drawTl) {
          if (wrap._drawTl.scrollTrigger) {
            wrap._drawTl.scrollTrigger.kill();
          }
          wrap._drawTl.kill();
          wrap._drawTl = null;
        }

        const desktopSVG = wrap.querySelector("[data-draw-scroll-desktop]");
        const mobileSVG  = wrap.querySelector("[data-draw-scroll-mobile]"); // optional

        // default: desktop
        let svgToUse = desktopSVG;

        // on mobile, use mobileSVG if it exists
        if (isMobile && mobileSVG) {
          svgToUse = mobileSVG;
        }

        if (!svgToUse) return;

        const path = svgToUse.querySelector("[data-draw-scroll-path]");
        if (!path) return;

        const tl = gsap.timeline({
          defaults: {
            ease: "linear" // scroll speed controls easing
          },
          scrollTrigger: {
            trigger: wrap,
            start: "clamp(top center)",  // When top of wrap reaches center of viewport
            end: "clamp(top top)", // When bottom of wrap reaches center of viewport
            scrub: true,
            invalidateOnRefresh: true
          }
        });

        tl.fromTo(path,
          { drawSVG: 0 },
          { drawSVG: "100%", duration: 1 }
        );

        // Keep a reference so we can kill it on breakpoint change
        wrap._drawTl = tl;
      });

      // Make sure ScrollTrigger recalculates
      ScrollTrigger.refresh();

      // Cleanup when breakpoint changes
      return () => {
        wrappers.forEach((wrap) => {
          if (wrap._drawTl) {
            if (wrap._drawTl.scrollTrigger) {
              wrap._drawTl.scrollTrigger.kill();
            }
            wrap._drawTl.kill();
            wrap._drawTl = null;
          }
        });
      };
    }
  );
}

// Initialize Draw Path on Scroll
__auroraOnReady(function () {
  initDrawPathOnScroll();
});

// --- SCRIPT 5 ---
gsap.registerPlugin(CustomEase, SplitText);
CustomEase.create('loader', '0.65, 0.01, 0.05, 0.99');

function initLogoRevealLoader() {
  const wrap = document.querySelector('[data-load-wrap]');
  if (!wrap) return;

  const container = wrap.querySelector('[data-load-container]');
  const bg = wrap.querySelector('[data-load-bg]');
  const progressBar = wrap.querySelector('[data-load-progress]');
  const logo = wrap.querySelector('[data-load-logo]');
  const textElements = Array.from(wrap.querySelectorAll('[data-load-text]'));

  // Reset targets that are * not * split text targets
  const resetTargets = Array.from(wrap.querySelectorAll('[data-load-reset]:not([data-load-text])'));

  // Main loader timeline
  const loadTimeline = gsap
    .timeline({
      defaults: {
        ease: 'loader',
        duration: 1.05,
      },
    })
    .set(wrap, { display: 'block' })
    .to(progressBar, { scaleX: 1 })
    .to(logo, { clipPath: 'inset(0% 0% 0% 0%)' }, '<')
    .to(container, { autoAlpha: 0, duration: 0.3 })
    .to(progressBar, { scaleX: 0, transformOrigin: 'right center', duration: 0.3 }, '<')
    .add('hideContent', '<')
    .to(bg, { yPercent: -101, duration: 0.55 }, 'hideContent')
    .set(wrap, { display: 'none' });

  // If there are items to hide FOUC for, reset them at the start
  if (resetTargets.length) {
    loadTimeline.set(resetTargets, { autoAlpha: 1 }, 0);
  }

  // If there's text items, split them, and add to load timeline
  if (textElements.length >= 2) {
    const firstWord = new SplitText(textElements[0], { type: 'lines,chars', mask: 'lines' });
    const secondWord = new SplitText(textElements[1], { type: 'lines,chars', mask: 'lines' });

    // Set initial states of the text elements and letters
    gsap.set([firstWord.chars, secondWord.chars], { autoAlpha: 0, yPercent: 125 });
    gsap.set(textElements, { autoAlpha: 1 });

    // first text in
    loadTimeline.to(
      firstWord.chars,
      {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.6,
        stagger: { each: 0.02 },
      },
      0,
    );

    // first text out while second text in
    loadTimeline.to(
      firstWord.chars,
      {
        autoAlpha: 0,
        yPercent: -125,
        duration: 0.4,
        stagger: { each: 0.02 },
      },
      '>+=0.4',
    );

    loadTimeline.to(
      secondWord.chars,
      {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.6,
        stagger: { each: 0.02 },
      },
      '<',
    );

    // second text out
    loadTimeline.to(
      secondWord.chars,
      {
        autoAlpha: 0,
        yPercent: -125,
        duration: 0.4,
        stagger: { each: 0.02 },
      },
      'hideContent-=0.5',
    );
  }
}

// Initialize Logo Reveal Loader
__auroraOnReady(() => {
  initLogoRevealLoader();
});

// --- SCRIPT 6 ---
gsap.registerPlugin(ScrollTrigger, SplitText)
  
function initHighlightText(){

  let splitHeadingTargets = document.querySelectorAll("[data-highlight-text]")
  splitHeadingTargets.forEach((heading) => {
    if (getComputedStyle(heading.closest('section, div') || heading).display === 'none') return;
    if (heading.offsetParent === null) return;
    
    const scrollStart = heading.getAttribute("data-highlight-scroll-start") || "top 90%"
    const scrollEnd = heading.getAttribute("data-highlight-scroll-end") || "center 40%"
    const fadedValue = heading.getAttribute("data-highlight-fade") || 0.2 // Opacity of letter
    const staggerValue =  heading.getAttribute("data-highlight-stagger") || 0.1 // Smoother reveal
    
    new SplitText(heading, {
      type: "words, chars",
      autoSplit: true,
      onSplit(self) {
        let ctx = gsap.context(() => {
          let tl = gsap.timeline({
            scrollTrigger: {
              scrub: true,
              trigger: heading, 
              start: scrollStart,
              end: scrollEnd,
            }
          })
          tl.from(self.chars,{
            autoAlpha: fadedValue,
            stagger: staggerValue,
            ease: "linear"
          })
        });
        return ctx; // return our animations so GSAP can clean them up when onSplit fires
      }
    });    
  });
}

// Initialize Highlight Text on Scroll
__auroraOnReady(() =>{
  initHighlightText();
});

// --- SCRIPT 7 ---
gsap.registerPlugin(Observer, CustomEase);
CustomEase.create('osmo', 'M0,0 C0.625,0.05 0,1 1,1');

function initLayeredImageSlider() {
  document.querySelectorAll('[data-layered-slider-init]').forEach((root) => {
    if (root._layeredSlider) root._layeredSlider.destroy();

    const titles = [...root.querySelectorAll('[data-layered-slider-title]')];
    if (!titles.length) return;
    const count = titles.length;

    const backgrounds = [...root.querySelectorAll('[data-layered-slider-bg]')];
    const maskItems = [...root.querySelectorAll('[data-layered-slider-mask-item]')];
    const maskFrame = root.querySelector('[data-layered-slider-mask]');
    const fill = root.querySelector('[data-layered-slider-fill]');
    const currentEl = root.querySelector('[data-layered-slider-current]');
    const totalEl = root.querySelector('[data-layered-slider-total]');
    const prevBtn = root.querySelector('[data-layered-slider-prev]');
    const nextBtn = root.querySelector('[data-layered-slider-next]');

    // All elements that 'pause' the autoplay on hover
    const controls = [...new Set([...titles, ...root.querySelectorAll('a, button')])];

    // Autoplay, value is seconds between slides, 0 disables autoplay
    const autoplayAttr = root.getAttribute('data-layered-slider-autoplay');
    const autoplay = autoplayAttr !== null ? parseFloat(autoplayAttr) : 5;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = gsap.utils.clamp;
    const wrap = (distance) => distance - count * Math.round(distance / count);

    const transitionDuration = 0.72;
    const backgroundZoom = 0;
    const titleGap = 0.68;
    const titleSpacing = 40;

    if (totalEl) totalEl.textContent = String(count).padStart(2, '0');

    let titleStep = 0;
    let maskStep = 0;
    const measure = () => {
      const widestTitle = Math.max(...titles.map((title) => title.offsetWidth));
      titleStep = Math.max(root.clientWidth * titleGap, widestTitle + titleSpacing);
      maskStep = maskFrame ? maskFrame.clientWidth : root.clientWidth;
    };
    measure();

    const state = { progress: 0 };
    let activeIndex = -1;

    // The active slide has [data-active] on its background, title, and mask
    const setActive = (previousIndex, index) => {
      [backgrounds, titles, maskItems].forEach((list) => {
        if (previousIndex >= 0 && list[previousIndex])
          list[previousIndex].removeAttribute('data-active');
        if (list[index]) list[index].setAttribute('data-active', '');
      });
    };

    const render = (progress) => {
      const centeredIndex = ((Math.round(progress) % count) + count) % count;

      for (let i = 0; i < count; i++) {
        // How far this slide sits from the centre: signed (left / right) and absolute.
        const offset = wrap(i - progress);
        const distance = Math.abs(offset);

        const background = backgrounds[i];
        if (background) {
          const backgroundOpacity = clamp(0, 1, 1 - distance);
          gsap.set(background, {
            opacity: backgroundOpacity,
            scale: 1 + backgroundZoom - backgroundZoom * backgroundOpacity,
            zIndex: Math.round(backgroundOpacity * 100),
          });
        }

        gsap.set(titles[i], {
          x: offset * titleStep,
          opacity: i === centeredIndex ? 1 : (root.clientWidth < 768 ? 0 : 0.18),
          pointerEvents: 'auto',
        });

        const maskItem = maskItems[i];
        if (maskItem) {
          gsap.set(maskItem, { x: offset * maskStep });
        }
      }

      // Sync the counter and [data-active] to whichever slide is now centred.
      if (centeredIndex !== activeIndex) {
        const previousIndex = activeIndex;
        activeIndex = centeredIndex;
        setActive(previousIndex, centeredIndex);
        if (currentEl) currentEl.textContent = String(centeredIndex + 1).padStart(2, '0');
      }
    };

    let hovering = 0;
    let autoTween = null;
    const startAutoplay = () => {
      if (!autoTween) return;
      autoTween.restart();
      if (hovering > 0) autoTween.pause();
    };

    let slideTween = null;
    let current = 0;
    function goTo(delta) {
      current += delta;
      if (slideTween) slideTween.kill();
      slideTween = gsap.to(state, {
        progress: current,
        duration: reduced ? 0 : transitionDuration,
        ease: 'osmo',
        onUpdate: () => render(state.progress),
      });
      startAutoplay();
    }

    // Step to a specific slide by index
    function goToIndex(i) {
      const delta = wrap(i - current);
      if (delta !== 0) goTo(delta);
    }

    // Autoplay fills the bar ONLY when slider is actually visible in viewport
    let isSliderInView = false;
    if (autoplay > 0 && !reduced && fill) {
      gsap.set(fill, { scaleX: 0, transformOrigin: 'left center' });
      autoTween = gsap.to(fill, {
        scaleX: 1,
        duration: autoplay,
        ease: 'none',
        paused: true,
        onComplete: () => goTo(1),
      });
    }
    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver((entries) => {
        isSliderInView = entries[0].isIntersecting;
        if (!autoTween) return;
        if (isSliderInView && hovering === 0) autoTween.resume();
        else autoTween.pause();
      }, { rootMargin: '0px', threshold: 0.15 }).observe(root);
    } else {
      isSliderInView = true;
    }

    // Support a horizontal swipe gesture to navigate
    let gestureUsed = false;
    const observer = Observer.create({
      target: root,
      type: 'touch,pointer',
      ignore: 'button, a',
      dragMinimum: 10,
      tolerance: 25,
      lockAxis: true,
      onDragStart() {
        gestureUsed = false;
      },
      onLeft() {
        if (!gestureUsed) {
          gestureUsed = true;
          goTo(1);
        }
      },
      onRight() {
        if (!gestureUsed) {
          gestureUsed = true;
          goTo(-1);
        }
      },
    });

    const onPrev = () => goTo(-1);
    const onNext = () => goTo(1);
    if (prevBtn) prevBtn.addEventListener('click', onPrev);
    if (nextBtn) nextBtn.addEventListener('click', onNext);

    // Click a title: the active one lets its link through, any other jumps to it.
    const onTitleClick = (e) => {
      const i = titles.indexOf(e.currentTarget);
      if (i === activeIndex) return;
      e.preventDefault();
      goToIndex(i);
    };
    titles.forEach((title) => title.addEventListener('click', onTitleClick));

    // Autoplay pauses while hovered or scrolled away
    const onEnter = () => {
      hovering++;
      if (autoTween) autoTween.pause();
    };
    const onLeave = () => {
      hovering = Math.max(0, hovering - 1);
      if (autoTween && hovering === 0 && isSliderInView) autoTween.resume();
    };
    controls.forEach((el) => {
      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointerleave', onLeave);
    });

    const onResize = () => {
      measure();
      render(state.progress);
    };
    window.addEventListener('resize', onResize);

    // Title widths change when the web font swaps in, so re-measure then too.
    if (document.fonts) document.fonts.ready.then(onResize);

    render(0);
    if (isSliderInView) startAutoplay();

    root._layeredSlider = {
      goTo,
      destroy() {
        observer.kill();
        if (slideTween) slideTween.kill();
        if (autoTween) autoTween.kill();
        window.removeEventListener('resize', onResize);
        if (prevBtn) prevBtn.removeEventListener('click', onPrev);
        if (nextBtn) nextBtn.removeEventListener('click', onNext);
        titles.forEach((title) => title.removeEventListener('click', onTitleClick));
        controls.forEach((el) => {
          el.removeEventListener('pointerenter', onEnter);
          el.removeEventListener('pointerleave', onLeave);
        });
        root._layeredSlider = null;
      },
    };
  });
}

// Initialize Layered Image Slider
__auroraOnReady(() => {
  initLayeredImageSlider();
});

// --- SCRIPT 8 Removed (Saved 700KB + Eliminated Hidden Three.js WebGL Render Loop) ---

// --- SCRIPT 9 ---
// Scoped Image Preview Cursor Follower
function initPreviewFollower() {
  if (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

  const wrappers = document.querySelectorAll('[data-follower-wrap]');

  wrappers.forEach(wrap => {
    const collection = wrap.querySelector('[data-follower-collection]');
    const items = wrap.querySelectorAll('[data-follower-item]');
    const follower = wrap.querySelector('[data-follower-cursor]');
    const followerInner = wrap.querySelector('[data-follower-cursor-inner]');
    if (!follower || !followerInner || !collection) return;

    document.body.appendChild(follower);

    let prevIndex = null;
    let firstEntry = true;

    const offset = 100;
    const duration = 0.5;
    const ease = 'power2.inOut';

    gsap.set(follower, { xPercent: -50, yPercent: -50 });

    const xTo = gsap.quickTo(follower, 'x', { duration: 0.55, ease: 'power3' });
    const yTo = gsap.quickTo(follower, 'y', { duration: 0.55, ease: 'power3' });

    // Only track cursor while hovering inside the Capabilities/Index container (zero global overhead)
    wrap.addEventListener('mousemove', e => {
      xTo(e.clientX);
      yTo(e.clientY);
    }, { passive: true });

    // Enter/leave per item within this wrap
    let clearTimer = null;
    items.forEach((item, index) => {
      item.addEventListener('mouseenter', () => {
        if (clearTimer) { clearTimer.kill(); clearTimer = null; }
        const forward = prevIndex === null || index > prevIndex;
        prevIndex = index;

        // animate out existing visuals
        follower.querySelectorAll('[data-follower-visual]').forEach(el => {
          gsap.killTweensOf(el);
          gsap.to(el, {
            yPercent: forward ? -offset : offset,
            duration,
            ease,
            overwrite: 'auto',
            onComplete: () => { if (el.parentNode) el.remove(); }
          });
        });

        // clone & insert new visual
        const visual = item.querySelector('[data-follower-visual]');
        if (!visual) return;
        const clone = visual.cloneNode(true);
        followerInner.appendChild(clone);

        // animate it in (unless it's the very first entry)
        if (!firstEntry) {
          gsap.fromTo(clone,
            { yPercent: forward ? offset : -offset },
            { yPercent: 0, duration, ease, overwrite: 'auto' }
          );
        } else {
          firstEntry = false;
        }
      });

      item.addEventListener('mouseleave', () => {
        follower.querySelectorAll('[data-follower-visual]').forEach(el => {
          gsap.killTweensOf(el);
          gsap.to(el, {
            yPercent: -offset,
            duration,
            ease,
            overwrite: 'auto',
            onComplete: () => { if (el.parentNode) el.remove(); }
          });
        });
      });
    });

    // If pointer leaves the collection, clear any visuals cleanly
    collection.addEventListener('mouseleave', () => {
      if (clearTimer) clearTimer.kill();
      const pending = Array.from(follower.querySelectorAll('[data-follower-visual]'));
      clearTimer = gsap.delayedCall(duration, () => {
        pending.forEach(el => { if (el.parentNode) el.remove(); });
        clearTimer = null;
      });
      firstEntry = true;
      prevIndex = null;
    });
  });
}
// Initialize Image Preview Cursor Follower
__auroraOnReady(() =>{
  initPreviewFollower();
})

// --- SCRIPT 10 (Unused Barba transition hooks removed) ---

// --- SCRIPT 11 ---
gsap.registerPlugin(ScrollTrigger);

function initFooterParallax(){
  if (typeof gsap === 'undefined' || !gsap.matchMedia) return;
  const mmFooter = gsap.matchMedia();
  mmFooter.add('(min-width: 768px)', () => {
    const tls = [];
    document.querySelectorAll('[data-footer-parallax]').forEach(el => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'clamp(top bottom)',
          end: 'clamp(top top)',
          scrub: true
        }
      });

      const inner = el.querySelector('[data-footer-parallax-inner]');
      const dark  = el.querySelector('[data-footer-parallax-dark]');

      if (inner) {
        tl.from(inner, {
          yPercent: -25,
          ease: 'linear'
        });
      }

      if (dark) {
        tl.from(dark, {
          opacity: 0.5,
          ease: 'linear'
        }, '<');
      }
      tls.push(tl);
    });
    return () => {
      tls.forEach(tl => {
        if (tl.scrollTrigger) tl.scrollTrigger.kill();
        tl.kill();
      });
      document.querySelectorAll('[data-footer-parallax-inner], [data-footer-parallax-dark]').forEach(n => {
        gsap.set(n, { clearProps: 'transform,opacity' });
      });
    };
  });
}
// Initialize Footer with Parallax Effect
__auroraOnReady(() => {
  initFooterParallax();
});

// --- SCRIPT 12 ---
function initArcScrollTransition() {
  gsap.registerPlugin(ScrollTrigger);

  const defaultMode = "cover";
  const defaultScrollStart = { cover: "bottom bottom", reveal: "top bottom" };
  const defaultScrollEnd = { cover: "bottom top", reveal: "top top" };
  const defaultScrub = 0.3;
  const defaultCurve = 12;

  const viewBox = 100;
  const svgNamespace = "http://www.w3.org/2000/svg";

  const instances = [];
  let mm = null;

  function getMode(wrapper) {
    return wrapper.dataset.mode === "reveal" ? "reveal" : defaultMode;
  }

  function getCurve(wrapper) {
    const value = parseFloat(wrapper.dataset.curve);
    return Number.isFinite(value) ? value : defaultCurve;
  }

  function getScrollStart(wrapper, mode) {
    return wrapper.dataset.scrollStart || defaultScrollStart[mode];
  }

  function getScrollEnd(wrapper, mode) {
    return wrapper.dataset.scrollEnd || defaultScrollEnd[mode];
  }

  function round(value) {
    return Math.round(value * 100) / 100;
  }

  function buildShape(wrapper) {
    const shape = document.createElementNS(svgNamespace, "svg");
    shape.setAttribute("data-arc-scroll-shape", "");
    shape.setAttribute("viewBox", `0 0 ${viewBox} ${viewBox}`);
    shape.setAttribute("preserveAspectRatio", "none");
    shape.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(svgNamespace, "path");
    path.setAttribute("data-arc-scroll-path", "");

    shape.appendChild(path);
    wrapper.appendChild(shape);

    return { shape, path };
  }

  function measureSection(instance) {
    const rect = instance.section.getBoundingClientRect();
    const aspect = rect.height ? rect.width / rect.height : 1;
    instance.depth = getCurve(instance.wrapper) * aspect;
  }

  function drawArc(instance, progress) {
    const fill = instance.mode === "cover" ? progress : 1 - progress;
    const curve = instance.depth * Math.sin(fill * Math.PI);

    if (instance.mode === "cover") {
      const edge = round(viewBox - viewBox * fill);
      const control = round(edge - curve * 2);
      instance.path.setAttribute("d", `M0 ${viewBox} L0 ${edge} Q${viewBox / 2} ${control} ${viewBox} ${edge} L${viewBox} ${viewBox} Z`);
      return;
    }

    const edge = round(viewBox * fill);
    const control = round(edge + curve * 2);
    instance.path.setAttribute("d", `M0 0 L0 ${edge} Q${viewBox / 2} ${control} ${viewBox} ${edge} L${viewBox} 0 Z`);
  }

  function createAnimation(instance) {
    const state = { progress: 0 };

    return gsap.to(state, {
      progress: 1,
      ease: "none",
      onUpdate: () => drawArc(instance, state.progress),
      scrollTrigger: {
        trigger: instance.section,
        start: getScrollStart(instance.wrapper, instance.mode),
        end: getScrollEnd(instance.wrapper, instance.mode),
        scrub: defaultScrub,
        invalidateOnRefresh: true,
        onRefresh: () => measureSection(instance),
      },
    });
  }

  function setupInstance(wrapper) {
    const { shape, path } = buildShape(wrapper);

    const instance = {
      wrapper,
      shape,
      path,
      section: wrapper.closest("section") || wrapper.parentElement,
      mode: getMode(wrapper),
      depth: 0,
    };

    measureSection(instance);
    drawArc(instance, 0);
    instance.tween = createAnimation(instance);

    return instance;
  }

  function destroyInstance(instance) {
    instance.tween.scrollTrigger?.kill();
    instance.tween.kill();
    instance.shape.remove();
  }

  function buildAll() {
    const wrappers = document.querySelectorAll("[data-arc-scroll-transition]");
    wrappers.forEach((wrapper) => {
      instances.push(setupInstance(wrapper));
    });
    ScrollTrigger.refresh();
  }

  function destroyAll() {
    instances.forEach(destroyInstance);
    instances.length = 0;
  }

  const wrappers = document.querySelectorAll("[data-arc-scroll-transition]");
  if (!wrappers.length) return;

  mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    buildAll();

    return () => {
      destroyAll();
    };
  });
}

// Initialize Arc Scroll Transition
__auroraOnReady(() => {
  initArcScrollTransition();
});

// --- SCRIPT 13 (Smooth Anchor Navigation, Active Badges, Email Copy, Slider Keys) ---
__auroraOnReady(() => {
  // Keyboard controls for Selected Works slider
  window.addEventListener('keydown', (e) => {
    const slider = document.getElementById('hero-slider');
    if (!slider) return;
    const r = slider.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight * 0.3) {
      if (e.key === 'ArrowRight') {
        const nextBtn = slider.querySelector('[data-layered-slider-next]');
        if (nextBtn) nextBtn.click();
      } else if (e.key === 'ArrowLeft') {
        const prevBtn = slider.querySelector('[data-layered-slider-prev]');
        if (prevBtn) prevBtn.click();
      }
    }
  });

  // GSAP ScrollTrigger Horizontal Track Driver (100% deterministic glide between Work & Expertise on >=992px)
  const horizWrapEl = document.querySelector('.horizontal-scroll');
  const horizFrameEl = horizWrapEl ? horizWrapEl.querySelector('.horizontal-frame') : null;
  if (horizWrapEl && horizFrameEl && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    const mmHoriz = gsap.matchMedia();
    mmHoriz.add('(min-width: 992px)', () => {
      const tween = gsap.to(horizFrameEl, {
        x: () => -Math.max(0, horizFrameEl.scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: horizWrapEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true
        }
      });
      return () => {
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(horizFrameEl, { clearProps: 'transform' });
      };
    });
  }

  // Mission Gallery Strip Horizontal Scrub (reveals cards 05 & 06 Parlance cleanly on scroll)
  const missionSecEl = document.getElementById('mission');
  const missionPhotosEl = missionSecEl ? missionSecEl.querySelector('.philanthropy-photos') : null;
  if (missionSecEl && missionPhotosEl && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    const mmMission = gsap.matchMedia();
    mmMission.add('(min-width: 768px)', () => {
      const mTween = gsap.to(missionPhotosEl, {
        x: () => -Math.max(0, missionPhotosEl.scrollWidth - window.innerWidth + 40),
        ease: 'none',
        scrollTrigger: {
          trigger: missionSecEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true
        }
      });
      return () => {
        if (mTween.scrollTrigger) mTween.scrollTrigger.kill();
        mTween.kill();
        gsap.set(missionPhotosEl, { clearProps: 'transform' });
      };
    });
  }

  // Smooth anchor scrolling (capture-phase overrides Webflow hash jump cleanly) + close mobile menu
  const scrollTargets = ['#hero-slider', '#capabilities'];
  const isHorizontalTrack = () => {
    if (!horizWrapEl || !horizFrameEl) return false;
    const style = getComputedStyle(horizFrameEl);
    return style.flexDirection !== 'column' && horizWrapEl.offsetHeight > window.innerHeight * 1.3;
  };

  document.addEventListener('click', (e) => {
    const anchor = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!anchor) return;
    const targetId = anchor.getAttribute('href');
    if (!targetId || targetId === '#') return;
    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    const closeMobMenu = () => {
      const mobPopup = document.querySelector('.mob-menu_pp');
      if (mobPopup) {
        mobPopup.style.display = 'none';
        mobPopup.style.opacity = '0';
        mobPopup.style.pointerEvents = 'none';
      }
    };
    const mobPopupCheck = document.querySelector('.mob-menu_pp');
    if (mobPopupCheck && getComputedStyle(mobPopupCheck).display !== 'none') {
      closeMobMenu();
    }

    let destY = 0;
    const horizIdx = scrollTargets.indexOf(targetId);
    if (targetId === '#hero-top') {
      destY = 0;
    } else if (horizIdx !== -1 && isHorizontalTrack()) {
      const horizTop = horizWrapEl.getBoundingClientRect().top + window.scrollY;
      const horizScrollable = Math.max(0, horizWrapEl.offsetHeight - window.innerHeight);
      destY = horizIdx === 0 ? horizTop : (horizTop + horizScrollable);
    } else {
      destY = targetEl.getBoundingClientRect().top + window.scrollY;
    }

    if (typeof lenis !== 'undefined' && lenis.scrollTo) {
      if (Math.abs(window.scrollY - destY) > 2) {
        lenis.scrollTo(destY, {
          duration: 0.85,
          force: true,
          onComplete: () => {
            if (Math.abs(window.scrollY - destY) > 12) {
              window.scrollTo({ top: destY, behavior: 'auto' });
              if (lenis.resize) lenis.resize();
            }
            if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
            updateActiveNav();
          }
        });
      }
    } else {
      window.scrollTo({ top: destY, behavior: 'smooth' });
    }
  }, true);

  // Accurate 4-zone active nav indicator (Hero -> Horizontal Camera -> Mission -> Footer)
  const navLinks = Array.from(document.querySelectorAll('.header_menu-links .menu-link, .mob-menu_pp-med .mob-menu_link'));
  const missionEl = document.getElementById('mission');
  const footerEl = document.getElementById('footer');
  const sliderEl = document.getElementById('hero-slider');
  const capEl = document.getElementById('capabilities');
  const horizPanels = [
    { href: '#hero-slider', el: sliderEl },
    { href: '#capabilities', el: capEl }
  ];

  const updateActiveNav = () => {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    let activeHref = '#hero-top';

    const horizTop = horizWrapEl ? (horizWrapEl.getBoundingClientRect().top + sy) : vh;
    const missionRect = missionEl ? missionEl.getBoundingClientRect() : null;
    const footerRect = footerEl ? footerEl.getBoundingClientRect() : null;

    if (footerRect && footerRect.top <= vh * 0.55) {
      activeHref = '#footer';
    } else if (missionRect && missionRect.top <= vh * 0.45) {
      activeHref = '#mission';
    } else if (sy >= horizTop - vh * 0.25) {
      if (isHorizontalTrack()) {
        let bestDist = Infinity;
        for (let i = 0; i < horizPanels.length; i++) {
          const p = horizPanels[i];
          if (!p.el) continue;
          const r = p.el.getBoundingClientRect();
          const centerDist = Math.abs((r.left + r.width * 0.5) - vw * 0.5);
          if (centerDist < bestDist) {
            bestDist = centerDist;
            activeHref = p.href;
          }
        }
      } else {
        const capRect = capEl ? capEl.getBoundingClientRect() : null;
        activeHref = (capRect && capRect.top <= vh * 0.45) ? '#capabilities' : '#hero-slider';
      }
    }

    navLinks.forEach((link) => {
      link.classList.toggle('w--current', link.getAttribute('href') === activeHref);
    });
  };
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('resize', updateActiveNav, { passive: true });
  updateActiveNav();

  // Reliable mobile menu open/close controller (mouse, touch & keyboard)
  const mobMenuOpen = document.querySelector('.mob-menu_icon');
  const mobMenuClose = document.querySelector('.cross-icon');
  const mobMenuDrawer = document.querySelector('.mob-menu_pp');
  const setMobMenuOpen = (open) => {
    if (!mobMenuDrawer) return;
    mobMenuDrawer.style.display = open ? 'flex' : 'none';
    mobMenuDrawer.style.opacity = open ? '1' : '0';
    mobMenuDrawer.style.pointerEvents = open ? 'auto' : 'none';
    mobMenuDrawer.style.transform = open ? 'translate3d(0,0,0)' : '';
  };
  if (mobMenuOpen) {
    mobMenuOpen.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      setMobMenuOpen(true);
    }, true);
    mobMenuOpen.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setMobMenuOpen(true);
      }
    });
  }
  if (mobMenuClose) {
    mobMenuClose.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      setMobMenuOpen(false);
    }, true);
    mobMenuClose.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setMobMenuOpen(false);
      }
    });
  }

  // Interactive email copy button in Footer (safe against rapid double-clicks)
  const emailBtn = document.getElementById('copy-email-btn');
  if (emailBtn) {
    const label = emailBtn.querySelector('.email-btn-label');
    const originalLabel = label ? label.textContent : '';
    let copyResetTimer = null;
    emailBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = 'kumar.rohit2003@icloud.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).catch(() => {});
      }
      if (label) {
        label.textContent = 'Copied: ' + email + ' ✓';
        if (copyResetTimer) clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(() => {
          label.textContent = originalLabel;
          copyResetTimer = null;
        }, 2400);
      }
    });
  }
});

