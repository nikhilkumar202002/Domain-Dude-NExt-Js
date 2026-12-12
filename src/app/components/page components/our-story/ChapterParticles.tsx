"use client";

import { useEffect, useRef } from "react";

type Props = {
  icons: string[];
};

const SAMPLE = 240;
const GAP = 4;
const DOT = 2.6;
const STAGGER = 0.7;
const REACH = 150;
const PUSH = 5200;
const SPRING = 0.05;
const FRICTION = 0.9;
const ACCENT_SHARE = 0.28;
const EASE = 5;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (x: number) => {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
};

const sampleIcon = (d: string) => {
  const off = document.createElement("canvas");
  off.width = off.height = SAMPLE;
  const o = off.getContext("2d", { willReadFrequently: true })!;
  o.scale(SAMPLE / 24, SAMPLE / 24);
  o.lineWidth = 0.9;
  o.lineCap = "round";
  o.lineJoin = "round";
  o.strokeStyle = "#fff";
  o.stroke(new Path2D(d));
  const data = o.getImageData(0, 0, SAMPLE, SAMPLE).data;
  const pts: [number, number][] = [];
  for (let y = 0; y < SAMPLE; y += GAP) {
    for (let x = 0; x < SAMPLE; x += GAP) {
      if (data[(y * SAMPLE + x) * 4 + 3] > 128) pts.push([x / SAMPLE, y / SAMPLE]);
    }
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  return pts;
};

const ChapterParticles = ({ icons }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const track = canvas?.closest<HTMLElement>(".dds-track");
    if (!canvas || !ctx || !track) return;

    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const chapters = Array.from(track.querySelectorAll<HTMLElement>(".dds-ch"));
    const anchors = chapters.map((c) => c.querySelector<HTMLElement>(".dds-ch-icon"));
    const LAST = chapters.length - 1;
    if (LAST < 0 || anchors.some((a) => !a)) return;

    const raw = icons.map(sampleIcon);
    const COUNT = Math.max(1, ...raw.map((p) => p.length));
    const sets = raw.map((pts) => {
      const out = new Float32Array(COUNT * 2);
      const n = pts.length || 1;
      for (let i = 0; i < COUNT; i++) {
        const p = pts[i % n] || [0.5, 0.5];
        out[i * 2] = p[0];
        out[i * 2 + 1] = p[1];
      }
      return out;
    });

    const burst = new Float32Array(COUNT * 2);
    const delay = new Float32Array(COUNT);
    const tone = new Uint8Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.35 + Math.random() * 0.65;
      burst[i * 2] = Math.cos(a) * r;
      burst[i * 2 + 1] = Math.sin(a) * r;
      delay[i] = Math.random();
      tone[i] = Math.random() < ACCENT_SHARE ? 1 : 0;
    }
    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const vx = new Float32Array(COUNT);
    const vy = new Float32Array(COUNT);

    let W = 0;
    let H = 0;
    let colors: [string, string] = ["#0054ff", "#0daaff"];
    const pointer = { x: -9999, y: -9999 };
    let flow = 0;
    let arrive = 0;
    let lastTime = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cs = getComputedStyle(canvas);
      colors = [
        cs.getPropertyValue("--primary").trim() || colors[0],
        cs.getPropertyValue("--secondary").trim() || colors[1],
      ];
    };

    const draw = () => {
      const cRect = canvas.getBoundingClientRect();
      const vh = window.innerHeight;
      const line = vh * 0.55 - 32;
      const tops = chapters.map((c) => c.getBoundingClientRect().top - line);

      let c0 = 0;
      for (let i = 0; i <= LAST; i++) if (tops[i] <= 0) c0 = i;
      let target = c0;
      if (c0 < LAST) {
        const span = tops[c0 + 1] - tops[c0];
        const p = span > 0 ? -tops[c0] / span : 0;
        target += clamp((p - 0.45) / 0.55, 0, 1);
      }
      const arriveTarget = smooth(1 + Math.min(0, -tops[0]) / (vh * 0.4));

      const now = performance.now();
      const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 1;
      lastTime = now;
      const k = 1 - Math.exp(-EASE * dt);
      if (Math.abs(target - flow) > 2) flow = target;
      flow += (target - flow) * k;
      if (Math.abs(target - flow) < 0.0005) flow = target;
      arrive += (arriveTarget - arrive) * k;

      const i0 = clamp(Math.floor(flow), 0, LAST);
      const i1 = Math.min(i0 + 1, LAST);
      const t = i1 === i0 ? 0 : flow - i0;

      const ra = anchors[i0]!.getBoundingClientRect();
      const rb = anchors[i1]!.getBoundingClientRect();
      const ax = ra.left - cRect.left;
      const ay = ra.top - cRect.top;
      const bx = rb.left - cRect.left;
      const by = rb.top - cRect.top;
      const sa = ra.width;
      const sb = rb.width;
      const a = sets[i0];
      const b = sets[i1];
      const lift = Math.abs(bx - ax) * 0.18;

      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 0.25 + 0.75 * arrive;
      const paths = [new Path2D(), new Path2D()];

      for (let i = 0; i < COUNT; i++) {
        const e = smooth(t * (1 + STAGGER) - delay[i] * STAGGER);
        const arc = Math.sin(Math.PI * e);
        const scatter = arc * Math.max(sa, sb) * 0.45 + (1 - arrive) * sa * 0.9;
        const hx = ax + a[i * 2] * sa + (bx + b[i * 2] * sb - ax - a[i * 2] * sa) * e + burst[i * 2] * scatter;
        const hy =
          ay + a[i * 2 + 1] * sa + (by + b[i * 2 + 1] * sb - ay - a[i * 2 + 1] * sa) * e +
          burst[i * 2 + 1] * scatter - arc * lift * (0.5 + delay[i]);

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

        const x = hx + px[i];
        const y = hy + py[i];
        if (y < -10 || y > H + 10) continue;
        const size = DOT * (1 + arc * 0.4);
        paths[tone[i]].rect(x, y, size, size);
      }

      ctx.fillStyle = colors[0];
      ctx.fill(paths[0]);
      ctx.fillStyle = colors[1];
      ctx.fill(paths[1]);
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let visible = false;
    const enabled = () => desktop.matches && !reduced.matches;

    const frame = () => {
      raf = 0;
      if (!visible || !enabled()) {
        lastTime = 0;
        return;
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf || !visible || !enabled()) {
        if (!enabled()) ctx.clearRect(0, 0, W, H);
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(track);

    const ro = new ResizeObserver(() => {
      resize();
      wake();
    });
    ro.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerleave", onPointerLeave);
    desktop.addEventListener("change", wake);
    reduced.addEventListener("change", wake);

    resize();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerleave", onPointerLeave);
      desktop.removeEventListener("change", wake);
      reduced.removeEventListener("change", wake);
    };
  }, [icons]);

  return (
    <div className="dds-flow" aria-hidden="true">
      <canvas ref={canvasRef} className="dds-flow-canvas" />
    </div>
  );
};

export default ChapterParticles;
