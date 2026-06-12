/* Elara Voss — portfolio interactions */
(() => {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduceMotion) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0 });
    else $(target)?.scrollIntoView({ behavior: "smooth" });
  };

  /* ---------- Text splitting ---------- */
  function splitChars(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((word, wi) => {
      const w = document.createElement("span");
      w.className = "word";
      w.style.display = "inline-block";
      [...word].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "char";
        c.textContent = ch;
        w.appendChild(c);
      });
      el.appendChild(w);
      if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return $$(".char", el);
  }

  const splitTargets = $$("[data-split]");
  const splitMap = new Map();
  splitTargets.forEach((el) => {
    el.style.overflow = "hidden";
    splitMap.set(el, splitChars(el));
  });

  /* ---------- Preloader + intro ---------- */
  const preloader = $("#preloader");
  const heroChars = $$(".hero__title .char");
  const heroReveals = $$(".hero [data-reveal-line]");

  if (reduceMotion) {
    preloader.remove();
    gsap.set([heroChars, heroReveals], { clearProps: "all" });
  } else {
    if (lenis) lenis.stop();
    gsap.set(heroChars, { yPercent: 110 });
    gsap.set(heroReveals, { y: 24, opacity: 0 });

    const counter = { v: 0 };
    const tl = gsap.timeline({
      defaults: { ease: "power3.inOut" },
      onComplete: () => {
        preloader.remove();
        if (lenis) lenis.start();
      },
    });

    tl.from(".preloader__name span", {
      yPercent: 120,
      duration: 0.7,
      stagger: 0.08,
      ease: "power3.out",
    })
      .to(counter, {
        v: 100,
        duration: 1.5,
        ease: "power2.inOut",
        onUpdate: () => {
          $("#preloaderCount").textContent = Math.round(counter.v);
          $("#preloaderBar").style.width = counter.v + "%";
        },
      }, "<")
      .to(".preloader__inner", { yPercent: -40, opacity: 0, duration: 0.5 }, "+=0.15")
      .to(preloader, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "<0.1")
      .to(heroChars, {
        yPercent: 0,
        duration: 1.1,
        stagger: 0.035,
        ease: "power4.out",
      }, "-=0.45")
      .to(heroReveals, {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
      }, "-=0.7");
  }

  /* ---------- Scroll reveals ---------- */
  if (!reduceMotion) {
    // Split headings outside the hero reveal on scroll
    splitTargets
      .filter((el) => !el.closest(".hero"))
      .forEach((el) => {
        gsap.from(splitMap.get(el), {
          yPercent: 110,
          duration: 1,
          stagger: 0.025,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });

    $$("[data-reveal-line]")
      .filter((el) => !el.closest(".hero"))
      .forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%" },
        });
      });

    $$(".work-item").forEach((item, i) => {
      gsap.from(item, {
        y: 60,
        opacity: 0,
        duration: 0.9,
        delay: (i % 2) * 0.05,
        ease: "power3.out",
        scrollTrigger: { trigger: item, start: "top 94%" },
      });
    });

    $$("[data-reveal-item]").forEach((el) => {
      gsap.from(el, {
        y: 50,
        opacity: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%" },
      });
    });

    // Hero parallax out
    gsap.to(".hero__content", {
      yPercent: -12,
      opacity: 0.25,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }

  /* ---------- Marquee ---------- */
  const track = $("#marqueeTrack");
  if (track) {
    track.innerHTML += track.innerHTML;
    if (!reduceMotion) {
      const loop = gsap.to(track, {
        xPercent: -50,
        duration: 22,
        ease: "none",
        repeat: -1,
      });
      // Speed up with scroll velocity
      ScrollTrigger.create({
        onUpdate: (self) => {
          const v = Math.min(Math.abs(self.getVelocity()) / 900, 3);
          gsap.to(loop, { timeScale: 1 + v, duration: 0.4, overwrite: true });
        },
      });
    }
  }

  /* ---------- About statement word scrub ---------- */
  const statement = $("#aboutStatement");
  if (statement) {
    const words = statement.textContent.trim().split(/\s+/);
    statement.innerHTML = words
      .map((w) => `<span class="w">${w}</span>`)
      .join(" ");
    if (!reduceMotion) {
      gsap.to($$(".w", statement), {
        opacity: 1,
        stagger: 0.06,
        ease: "none",
        scrollTrigger: {
          trigger: statement,
          start: "top 80%",
          end: "bottom 45%",
          scrub: 0.4,
        },
      });
    } else {
      $$(".w", statement).forEach((w) => (w.style.opacity = 1));
    }
  }

  /* ---------- Stat counters ---------- */
  $$("[data-stat]").forEach((stat) => {
    const target = +stat.dataset.stat;
    const num = $("[data-count]", stat);
    if (reduceMotion) {
      num.textContent = target;
      return;
    }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.6,
      ease: "power2.out",
      scrollTrigger: { trigger: stat, start: "top 90%" },
      onUpdate: () => (num.textContent = Math.round(obj.v)),
    });
  });

  /* ---------- Work hover preview (desktop) ---------- */
  const preview = $("#workPreview");
  const previewImg = $("#workPreviewImg");
  const workList = $("#workList");
  if (finePointer && window.innerWidth > 820 && preview && workList) {
    const xTo = gsap.quickTo(preview, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(preview, "y", { duration: 0.5, ease: "power3" });

    workList.addEventListener("pointermove", (e) => {
      xTo(e.clientX + 24);
      yTo(e.clientY - preview.offsetHeight / 2);
    });
    $$(".work-item").forEach((item) => {
      item.addEventListener("pointerenter", () => {
        previewImg.src = item.dataset.preview;
        gsap.to(preview, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.4,
          ease: "power3.out",
        });
      });
      item.addEventListener("pointerleave", () => {
        gsap.to(preview, {
          autoAlpha: 0,
          scale: 0.9,
          duration: 0.3,
          ease: "power3.in",
        });
      });
    });
  }

  /* ---------- Custom cursor ---------- */
  const cursor = $("#cursor");
  if (finePointer && cursor && !reduceMotion) {
    const label = $(".cursor__label", cursor);
    const cx = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3" });
    const cy = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3" });
    window.addEventListener("pointermove", (e) => {
      cx(e.clientX);
      cy(e.clientY);
    });
    document.addEventListener("pointerover", (e) => {
      const labeled = e.target.closest("[data-cursor]");
      const interactive = e.target.closest("a, button");
      cursor.classList.toggle("is-label", !!labeled);
      cursor.classList.toggle("is-hover", !!interactive && !labeled);
      if (labeled) label.textContent = labeled.dataset.cursor;
    });
    document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
    document.addEventListener("mouseenter", () => cursor.classList.remove("is-hidden"));
  }

  /* ---------- Magnetic elements ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-magnetic]").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener("pointerleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const menu = $("#mobileMenu");
  let menuOpen = false;
  if (burger && menu) {
    const links = $$(".menu__nav a", menu);
    gsap.set(links, { yPercent: 60, opacity: 0 });

    burger.addEventListener("click", () => {
      menuOpen = !menuOpen;
      burger.setAttribute("aria-expanded", menuOpen);
      menu.setAttribute("aria-hidden", !menuOpen);
      if (menuOpen) {
        if (lenis) lenis.stop();
        gsap.timeline()
          .set(menu, { visibility: "visible" })
          .to(menu, {
            clipPath: "inset(0% 0 0% 0)",
            duration: 0.7,
            ease: "power4.inOut",
          })
          .to(links, {
            yPercent: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.07,
            ease: "power3.out",
          }, "-=0.25");
      } else {
        if (lenis) lenis.start();
        gsap.timeline()
          .to(menu, {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.6,
            ease: "power4.inOut",
          })
          .set(menu, { visibility: "hidden" })
          .set(links, { yPercent: 60, opacity: 0 });
      }
    });

    links.forEach((a) =>
      a.addEventListener("click", () => menuOpen && burger.click())
    );
  }

  /* ---------- Anchor scrolling ---------- */
  $$("[data-scroll-to]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const hash = a.getAttribute("href");
      if (!hash || !hash.startsWith("#")) return;
      e.preventDefault();
      scrollTo(hash);
    });
  });

  /* ---------- Local time ---------- */
  const timeEls = $$("[data-local-time]");
  function tickClock() {
    const t = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Amsterdam",
      timeZoneName: "short",
    });
    timeEls.forEach((el) => (el.textContent = t));
  }
  tickClock();
  setInterval(tickClock, 30000);
})();
