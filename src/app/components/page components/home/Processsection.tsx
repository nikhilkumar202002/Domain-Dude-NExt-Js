"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import "./Processsection.css";

/* -------------------------------------------------------
   "How it works" — pinned process dial.
   While the section scrolls past, the stage sticks: the number dial on
   the left turns, the steps rise through the middle (sharp at the centre,
   blurred away from it) and on the right a field of dots reforms from one
   step's icon into the next. The cursor pushes the dots away.
   Without JS (or with reduced motion) the steps are a plain list.
------------------------------------------------------- */

type Step = {
  title: string;
  text: string;
  pills: string[];
  icon: string; // 24×24 SVG path data, sampled into dots
  link?: { href: string; label: string };
};

const steps: Step[] = [
  {
    title: "Discovery call",
    text: "A free, no-obligation call about your business, your audience, your goals and your budget.",
    pills: ["Free call", "Goals", "Budget"],
    icon: "M4.5 5.5h15v10h-8l-4 3.5v-3.5h-3z",
  },
  {
    title: "Strategy & proposal",
    text: "We map out what gets built, when, and for how much. You get a clear proposal before any work starts.",
    pills: ["Scope", "Timeline", "Proposal"],
    icon: "M5 3.5H19V20.5H5Z M8.5 10l1.4 1.4L13 8.5 M8 15h8 M8 17.5h5",
  },
  {
    title: "Design",
    text: "Wireframes first, then the full brand and UI design. You review and give feedback before anything is built.",
    pills: ["Wireframes", "UI design", "Feedback"],
    icon: "M3.5 4.5H10.5V11.5H3.5Z M3.5 14H10.5V19.5H3.5Z M13.5 4.5H20.5V19.5H13.5Z",
    link: { href: "/our-services", label: "Our design services" },
  },
  {
    title: "Develop",
    text: "We build it to match the design: fast, responsive and SEO-ready, tested on phone, tablet and desktop.",
    pills: ["Frontend", "Backend", "Testing"],
    icon: "M9 8l-4 4 4 4M15 8l4 4-4 4",
    link: { href: "/our-services", label: "Our development services" },
  },
  {
    title: "Launch & grow",
    text: "Your site goes live and you get the keys. We stay on hand for support, SEO and marketing as you grow.",
    pills: ["Launch", "Support", "Growth"],
    icon: "M12 2.5c3.2 2.6 4.8 6 4.8 10.2l-2.3 3.8h-5l-2.3-3.8C7.2 8.5 8.8 5.1 12 2.5Z M10.5 9.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0 M9.5 16.5L7 20 M14.5 16.5L17 20 M12 18v3.5",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const Processsection = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return; // stays a plain list

    const stage = section.querySelector<HTMLElement>(".pdl-stage")!;
    const stepEls = Array.from(section.querySelectorAll<HTMLElement>(".pdl-step"));
    const nums = Array.from(section.querySelectorAll<HTMLElement>(".pdl-num"));
    const wheel = section.querySelector<HTMLElement>(".pdl-wheel");
    const dialEl = section.querySelector<HTMLElement>(".pdl-dial");
    const indexEl = section.querySelector<HTMLElement>("[data-pdl-index]");
    const canvas = section.querySelector<HTMLCanvasElement>(".pdl-particles");
    const LAST = stepEls.length - 1;
    if (LAST < 1) return;

    section.classList.add("is-dial");

    const SPREAD = 62; // svh between neighbouring steps
    const MAX_BLUR = 12; // px of blur one step away from the centre

    let stepAngle = 28;
    let dialDir = 1;
    const readDial = () => {
      if (!dialEl) return;
      const cs = getComputedStyle(dialEl);
      stepAngle = parseFloat(cs.getPropertyValue("--step-angle")) || 28;
      dialDir = parseFloat(cs.getPropertyValue("--dial-dir")) || 1;
    };

    /* ---------- Particles ---------- */
    const GAP = 4;
    const DOT = 2;
    const ctx = canvas?.getContext("2d") ?? null;
    let COUNT = 0;
    let W = 0;
    let H = 0;
    let fieldSize = 0;
    let sets: Float32Array[] = [];
    let px = new Float32Array(0);
    let py = px;
    let vx = px;
    let vy = px;
    let burst = px;
    let dotColor = "#0054ff";
    const pointer = { x: -9999, y: -9999 };

    // Stroke one 24×24 icon and return every GAP-grid point on the stroke,
    // shuffled so each dot's partner in the next icon is somewhere else
    // entirely (the change reads as a swirl, not a slide).
    const sample = (d: string, size: number) => {
      const off = document.createElement("canvas");
      off.width = off.height = size;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.scale(size / 24, size / 24);
      o.lineWidth = 0.9;
      o.lineCap = "round";
      o.lineJoin = "round";
      o.strokeStyle = "#fff";
      o.stroke(new Path2D(d));
      const data = o.getImageData(0, 0, size, size).data;
      const pts: [number, number][] = [];
      for (let y = 0; y < size; y += GAP) {
        for (let x = 0; x < size; x += GAP) {
          if (data[(y * size + x) * 4 + 3] > 128) pts.push([x, y]);
        }
      }
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      return pts;
    };

    const build = () => {
      if (!ctx || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = window.innerWidth >= 1024;
      fieldSize = Math.round(wide ? Math.min(W * 0.98, H * 0.93) : Math.min(W * 0.98, H * 0.96));
      const ox = wide ? W - fieldSize + fieldSize * 0.02 : (W - fieldSize) / 2;
      const oy = wide ? H - fieldSize : (H - fieldSize) / 2;
      const raw = steps.map((s) => sample(s.icon, fieldSize));
      COUNT = Math.max(1, ...raw.map((p) => p.length));
      sets = raw.map((pts) => {
        const out = new Float32Array(COUNT * 2);
        const n = pts.length || 1;
        for (let i = 0; i < COUNT; i++) {
          const p = pts[i % n] || [fieldSize / 2, fieldSize / 2];
          out[i * 2] = p[0] + ox;
          out[i * 2 + 1] = p[1] + oy;
        }
        return out;
      });
      px = new Float32Array(COUNT);
      py = new Float32Array(COUNT);
      vx = new Float32Array(COUNT);
      vy = new Float32Array(COUNT);
      burst = new Float32Array(COUNT * 2);
      for (let i = 0; i < COUNT; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.35 + Math.random() * 0.65;
        burst[i * 2] = Math.cos(a) * r;
        burst[i * 2 + 1] = Math.sin(a) * r;
      }
      const c = getComputedStyle(canvas).getPropertyValue("--dot-color").trim();
      if (c) dotColor = c;
    };

    const REACH = 175;
    const PUSH = 6500;
    const SPRING = 0.05;
    const FRICTION = 0.9;

    const drawParticles = (f: number) => {
      if (!ctx || !sets.length) return;
      const i0 = clamp(Math.floor(f), 0, LAST);
      const i1 = Math.min(i0 + 1, LAST);
      const raw = clamp(f - i0, 0, 1);
      const t = raw * raw * (3 - 2 * raw); // smoothstep
      const a = sets[i0];
      const b = sets[i1];
      const spread = Math.sin(Math.PI * t) * fieldSize * 0.32; // half-way burst
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      for (let i = 0; i < COUNT; i++) {
        const hx = a[i * 2] + (b[i * 2] - a[i * 2]) * t + burst[i * 2] * spread;
        const hy = a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * t + burst[i * 2 + 1] * spread;
        // the scroll alone places a dot; only the cursor offset has physics
        const dx = hx + px[i] - pointer.x;
        const dy = hy + py[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REACH * REACH) {
          const force = PUSH / Math.max(d2, 400);
          const d = Math.sqrt(d2) || 1;
          vx[i] += (dx / d) * force;
          vy[i] += (dy / d) * force;
        }
        vx[i] = (vx[i] - px[i] * SPRING) * FRICTION;
        vy[i] = (vy[i] - py[i] * SPRING) * FRICTION;
        px[i] += vx[i];
        py[i] += vy[i];
        ctx.rect(hx + px[i], hy + py[i], DOT, DOT);
      }
      ctx.fill();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);

    /* ---------- Scroll → steps, dial and dots ---------- */
    const progress = () => {
      const r = section.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      return total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    };

    let f = 0;
    let active = -1;
    const layout = () => {
      stepEls.forEach((s, i) => {
        const d = i - f;
        const dist = Math.min(Math.abs(d), 1);
        s.style.transform = `translateY(calc(-50% + ${(d * SPREAD).toFixed(3)}svh))`;
        const soft = Math.max(0, dist - 0.18) / 0.82;
        s.style.filter = soft > 0.005 ? `blur(${(soft * MAX_BLUR).toFixed(2)}px)` : "none";
        s.style.opacity = (1 - dist * 0.97).toFixed(3);
        s.style.visibility = Math.abs(d) > 1.4 ? "hidden" : "";
      });
      if (wheel) wheel.style.transform = `rotate(${(-dialDir * f * stepAngle).toFixed(3)}deg)`;
      const now = clamp(Math.round(f), 0, LAST);
      if (now !== active) {
        active = now;
        nums.forEach((n, i) => n.classList.toggle("is-active", i === now));
        stepEls.forEach((s, i) => s.classList.toggle("is-active", i === now));
        if (indexEl) indexEl.textContent = pad(now + 1);
      }
    };

    let visible = false;
    let running = false;
    let raf = 0;
    let built = false;

    const firstBuild = () => {
      if (built) return;
      built = true;
      readDial();
      build();
      f = progress() * LAST;
      layout();
      drawParticles(f);
    };

    const frame = () => {
      if (!running) return;
      f = progress() * LAST;
      layout();
      drawParticles(f);
      if (!visible) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (running || !visible) return;
      firstBuild();
      running = true;
      raf = requestAnimationFrame(frame);
    };

    const visIO = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) wake();
    });
    visIO.observe(section);

    // sampling the icons is ~20ms of work: do it about a screen early
    const nearIO = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        nearIO.disconnect();
        firstBuild();
      },
      { rootMargin: "100% 0px" }
    );
    nearIO.observe(section);

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!built) return;
        readDial();
        build();
        layout();
        drawParticles(f);
        wake();
      }, 150);
    };
    window.addEventListener("resize", onResize);

    // keyboard: focusing a link in a step scrolls to where that step sits
    const focusHandlers = stepEls.map((s, i) => {
      const h = () => {
        requestAnimationFrame(() => {
          const top = section.getBoundingClientRect().top + window.scrollY;
          const total = section.offsetHeight - window.innerHeight;
          window.scrollTo({ top: top + total * (i / LAST), behavior: "instant" as ScrollBehavior });
        });
      };
      s.addEventListener("focusin", h);
      return h;
    });

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      visIO.disconnect();
      nearIO.disconnect();
      window.removeEventListener("resize", onResize);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      stepEls.forEach((s, i) => {
        s.removeEventListener("focusin", focusHandlers[i]);
        s.style.cssText = "";
      });
      if (wheel) wheel.style.transform = "";
      section.classList.remove("is-dial");
    };
  }, []);

  return (
    <section className="pdl" id="process" ref={sectionRef} aria-labelledby="pdl-title">
      <div className="pdl-stage">
        <div className="pdl-grain" aria-hidden="true" />
        <div className="container pdl-top">
          <span className="pdl-eyebrow">How it works</span>
          <h2 className="pdl-heading" id="pdl-title">
            From first call to launch.
          </h2>
          <span className="pdl-counter">
            <b data-pdl-index>01</b> / {pad(steps.length)}
          </span>
        </div>

        <div className="pdl-dial" aria-hidden="true">
          <div className="pdl-ring" />
          <div className="pdl-wheel">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`pdl-num${i === 0 ? " is-active" : ""}`}
                style={{ "--i": i } as React.CSSProperties}
              >
                <span>
                  <i />
                  {pad(i + 1)}
                </span>
              </span>
            ))}
          </div>
        </div>

        <canvas className="pdl-particles" aria-hidden="true" />

        <ol className="pdl-steps">
          {steps.map((s, i) => (
            <li key={s.title} className="pdl-step">
              <span className="pdl-label">Step {pad(i + 1)}</span>
              <h3 className="pdl-title">{s.title}</h3>
              <p>{s.text}</p>
              <ul className="pdl-pills">
                {s.pills.map((p) => (
                  <li key={p} className="pdl-pill">
                    {p}
                  </li>
                ))}
              </ul>
              {s.link && (
                <Link className="pdl-link" href={s.link.href}>
                  {s.link.label} <span aria-hidden="true">→</span>
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Processsection;
