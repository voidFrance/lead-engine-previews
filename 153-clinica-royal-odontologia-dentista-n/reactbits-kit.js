/**
 * React Bits Free — Executive Zero-Lag Animation & Component Kit
 * Port of reactbits.dev executive modules:
 *   SplitText, BlurText, RotatingText, AnimatedContent, CountUp,
 *   SpotlightCard, BorderBeam, GlareHover, CardSwap, LogoLoop, Magnet, TiltedCard.
 * Zero scroll listeners, 100% GPU composite transforms, respects prefers-reduced-motion.
 */
(function () {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. SplitText, BlurText & AnimatedContent (one-shot IntersectionObserver — zero scroll lag!)
  function initReveals() {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("rb-in");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    document.querySelectorAll('[data-rb~="split-text"]').forEach((el) => {
      if (el.dataset.rbDone) return;
      el.dataset.rbDone = "1";
      // Preserve child elements if any (e.g. rotating-text inside h1); split text nodes cleanly
      if (el.children.length === 0) {
        const words = el.textContent.trim().split(/\s+/);
        el.innerHTML = words
          .map((w, i) => `<span class="rb-split-mask"><span class="rb-split-inner" style="--rb-delay:${i * 42}ms">${w}</span></span>`)
          .join(" ");
      } else {
        el.setAttribute("data-rb", (el.getAttribute("data-rb") || "") + " animated-content");
      }
      if (reduced) el.classList.add("rb-in");
      else obs.observe(el);
    });

    document.querySelectorAll('[data-rb~="blur-text"]').forEach((el) => {
      if (el.dataset.rbDone) return;
      el.dataset.rbDone = "1";
      if (el.children.length === 0) {
        const words = el.textContent.trim().split(/\s+/);
        el.innerHTML = words
          .map((w, i) => `<span class="rb-blur-word" style="--rb-delay:${i * 40}ms">${w}</span>`)
          .join(" ");
      }
      if (reduced) el.classList.add("rb-in");
      else obs.observe(el);
    });

    // Automatic sibling stagger for AnimatedContent
    const parentCounts = new WeakMap();
    document.querySelectorAll('[data-rb~="animated-content"]').forEach((el) => {
      if (el.dataset.rbAnimDone) return;
      el.dataset.rbAnimDone = "1";
      const p = el.parentElement || document.body;
      const idx = parentCounts.get(p) || 0;
      parentCounts.set(p, idx + 1);
      const delay = Math.min(idx * 70, 350);
      el.style.setProperty("--rb-stagger", `${delay}ms`);
      if (reduced) el.classList.add("rb-in");
      else obs.observe(el);
    });
  }

  // 2. RotatingText (smooth executive word slot swap)
  function initRotatingText() {
    document.querySelectorAll('[data-rb~="rotating-text"]').forEach((el) => {
      if (el.dataset.rbRotDone) return;
      el.dataset.rbRotDone = "1";
      const raw = (el.dataset.rbWords || "").split("|").map((s) => s.trim()).filter(Boolean);
      if (raw.length < 2) return;
      el.classList.add("rb-rotate-wrap");
      el.innerHTML = raw
        .map((w, i) => `<span class="rb-rotate-item ${i === 0 ? "is-active" : ""}">${w}</span>`)
        .join("");
      if (reduced) return;

      const items = Array.from(el.querySelectorAll(".rb-rotate-item"));
      let cur = 0;
      const ms = parseInt(el.dataset.rbInterval || "2800", 10);
      setInterval(() => {
        const prev = cur;
        cur = (cur + 1) % items.length;
        items[prev].classList.remove("is-active");
        items[prev].classList.add("is-exit");
        setTimeout(() => items[prev].classList.remove("is-exit"), 600);
        items[cur].classList.add("is-active");
      }, ms);
    });
  }

  // 3. CardSwap (interactive stacked review/highlight deck)
  function initCardSwap() {
    document.querySelectorAll('[data-rb~="card-swap"]').forEach((deck) => {
      if (deck.dataset.rbSwapDone) return;
      deck.dataset.rbSwapDone = "1";
      const cards = Array.from(deck.querySelectorAll(".rb-swap-card"));
      if (cards.length < 2) return;
      let active = 0;
      let paused = false;

      function layout() {
        cards.forEach((c, i) => {
          const rel = (i - active + cards.length) % cards.length;
          c.setAttribute("data-pos", rel <= 2 ? String(rel) : "hidden");
        });
      }
      function next() {
        active = (active + 1) % cards.length;
        layout();
      }
      layout();
      deck.addEventListener("click", next);
      deck.addEventListener("pointerenter", () => { paused = true; });
      deck.addEventListener("pointerleave", () => { paused = false; });
      if (!reduced) {
        const ms = parseInt(deck.dataset.rbInterval || "4600", 10);
        setInterval(() => { if (!paused) next(); }, ms);
      }
    });
  }

  // 4. CountUp
  function initCountUp() {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          obs.unobserve(el);
          const target = parseFloat(el.dataset.rbTo || el.textContent.replace(/[^\d.,]/g, "").replace(",", "."));
          if (isNaN(target)) return;
          const decimals = parseInt(el.dataset.rbDecimals || (String(target).includes(".") ? "1" : "0"), 10);
          const prefix = el.dataset.rbPrefix || "";
          const suffix = el.dataset.rbSuffix || "";
          if (reduced) {
            el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
            return;
          }
          const duration = 1000;
          const t0 = performance.now();
          function step(now) {
            const p = Math.min((now - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 4);
            el.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.3 }
    );
    document.querySelectorAll('[data-rb~="count-up"]').forEach((el) => obs.observe(el));
  }

  // 5. SpotlightCard
  function initSpotlight() {
    document.querySelectorAll('[data-rb~="spotlight"]').forEach((el) => {
      if (el.dataset.rbSpotBound) return;
      el.dataset.rbSpotBound = "1";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--rb-x", `${e.clientX - r.left}px`);
        el.style.setProperty("--rb-y", `${e.clientY - r.top}px`);
      });
    });
  }

  // 6. LogoLoop
  function initLogoLoop() {
    document.querySelectorAll('[data-rb~="logo-loop"]').forEach((el) => {
      if (el.dataset.rbLoopDone) return;
      el.dataset.rbLoopDone = "1";
      const track = el.querySelector(".rb-loop-track");
      if (track) track.innerHTML += track.innerHTML;
    });
  }

  // 7. Optional Magnet / Tilted
  function initOptIn() {
    if (reduced) return;
    document.querySelectorAll('[data-rb~="magnet"]').forEach((el) => {
      if (el.dataset.rbMagBound) return;
      el.dataset.rbMagBound = "1";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = "translate3d(0,0,0)"; });
    });
    document.querySelectorAll('[data-rb~="tilted"]').forEach((el) => {
      if (el.dataset.rbTiltBound) return;
      el.dataset.rbTiltBound = "1";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = "perspective(900px) rotateX(0) rotateY(0)"; });
    });
  }

  window.ReactBits = {
    init() {
      initReveals();
      initRotatingText();
      initCardSwap();
      initCountUp();
      initSpotlight();
      initLogoLoop();
      initOptIn();
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.ReactBits.init());
  } else {
    window.ReactBits.init();
  }
})();
