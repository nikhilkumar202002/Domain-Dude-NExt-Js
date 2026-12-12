"use client";

import { useEffect, useRef } from "react";

type Props = {
  play: boolean;
  className?: string;
};

const TAU = Math.PI * 2;
const RAYS = 9;
const COMB = 0.55;
const SPEED = 0.11;
const SPREAD = 1.1;
const INTRO_SECONDS = 2.6;
const TRAIL_DECAY = 0.9;
const BOOST_DECAY = 0.94;
const HOVER_HALO = 0.045;
const SECONDARY_SHARE = 0.37;

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const smoothstep = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

const ShapeGrid = ({ play, className }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playRef = useRef(play);
  const startRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    playRef.current = play;
    if (play) startRef.current?.();
  }, [play]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;

    let cols = 0;
    let rows = 0;
    let cell = 10;
    let width = 0;
    let height = 0;
    let radius = new Float32Array(0);
    let angle = new Float32Array(0);
    let ray = new Float32Array(0);
    let mask = new Float32Array(0);
    let tone = new Uint8Array(0);
    let shown = new Float32Array(0);
    let boost = new Float32Array(0);
    let colors: [string, string] = ["#0054ff", "#0daaff"];

    const readColors = () => {
      const cs = getComputedStyle(canvas);
      colors = [
        cs.getPropertyValue("--primary").trim() || "#0054ff",
        cs.getPropertyValue("--secondary").trim() || "#0daaff",
      ];
    };

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      cell = Math.min(14, Math.max(8, width / 140));
      cols = Math.ceil(width / cell);
      rows = Math.ceil(height / cell);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const n = cols * rows;
      radius = new Float32Array(n);
      angle = new Float32Array(n);
      ray = new Float32Array(n);
      mask = new Float32Array(n);
      tone = new Uint8Array(n);
      shown = new Float32Array(n);
      boost = new Float32Array(n);
      const aspect = width / height;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const u = (c + 0.5) / cols;
          const v = (r + 0.5) / rows;
          const dx = (u - 0.9) * aspect;
          const dy = v + 0.35;
          const a = Math.atan2(dx, dy);
          radius[i] = Math.hypot(dx, dy);
          angle[i] = a;
          const k = (a * RAYS) / Math.PI;
          const f = k - Math.round(k);
          ray[i] = 1 - COMB + COMB * Math.exp(-(f * f) / (2 * 0.2 * 0.2));
          const my = (v - 0.74) / 0.26;
          const mx = ((u - 0.22) * aspect) / 0.75;
          mask[i] = 1 - 0.9 * Math.exp(-(my * my + mx * mx));
          tone[i] = hash(c + 4801, r + 911) < SECONDARY_SHARE ? 1 : 0;
        }
      }
    };

    let introAt = -1;
    let last = performance.now();
    const pointer = { col: -1, row: -1, lastCol: -1, lastRow: -1, gain: 0 };

    const splat = (pc: number, pr: number, amount: number, rad: number) => {
      const c0 = Math.max(0, Math.floor(pc - rad));
      const c1 = Math.min(cols - 1, Math.ceil(pc + rad));
      const r0 = Math.max(0, Math.floor(pr - rad));
      const r1 = Math.min(rows - 1, Math.ceil(pr + rad));
      for (let r = r0; r <= r1; r++) {
        for (let c = c0; c <= c1; c++) {
          const jitter = hash(c + performance.now() * 0.001, r);
          const d = Math.hypot(c - pc, r - pr) / (rad * (0.7 + 0.6 * jitter));
          if (d >= 1) continue;
          const i = r * cols + c;
          boost[i] = Math.min(1, boost[i] + amount * (1 - d) * (1 - d) * (0.55 + 0.9 * jitter));
        }
      }
    };

    const applyPointer = () => {
      if (pointer.col < 0) return;
      const rad = Math.max(5, cols * 0.055);
      splat(pointer.col, pointer.row, HOVER_HALO, rad * 0.8);
      if (pointer.gain <= 0.01) return;
      const dc = pointer.col - pointer.lastCol;
      const dr = pointer.row - pointer.lastRow;
      const dist = Math.hypot(dc, dr);
      const steps = Math.max(1, Math.ceil(dist / (rad * 0.5)));
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        splat(pointer.lastCol + dc * k, pointer.lastRow + dr * k, pointer.gain / steps, rad);
      }
      pointer.lastCol = pointer.col;
      pointer.lastRow = pointer.row;
      pointer.gain *= 0.85;
    };

    const draw = (time: number, dt: number) => {
      const t = time / 1000;
      const intro = reduced ? 1 : introAt < 0 ? 0 : smoothstep((time - introAt) / (INTRO_SECONDS * 1000));
      const trail = Math.pow(TRAIL_DECAY, dt * 60);
      const fade = Math.pow(BOOST_DECAY, dt * 60);

      applyPointer();

      const fills = [new Path2D(), new Path2D()];
      const lines = [new Path2D(), new Path2D()];
      const crosses = [new Path2D(), new Path2D()];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const phase = t * SPEED - radius[i] * SPREAD + 0.06 * Math.sin(angle[i] * 7 + t * 0.4);
          let w = (0.5 - 0.5 * Math.cos(TAU * phase)) * ray[i];
          w = smoothstep((w - 0.38) / 0.6) * 0.85 * mask[i] * intro;
          w += boost[i] * (0.45 + 0.55 * mask[i]) * (1 - 0.5 * w) * intro;
          boost[i] *= fade;

          const prev = shown[i] * trail;
          const level = w > prev ? w : prev;
          shown[i] = level;
          if (level < 0.07) continue;

          const x = (c + 0.5) * cell;
          const y = (r + 0.5) * cell;
          const h = (cell * 0.93 * (0.29 + 0.71 * Math.pow(level, 1.2))) / 2;
          const k = tone[i];

          if (level > 0.78) {
            fills[k].rect(x - h, y - h, h * 2, h * 2);
          } else if (level > 0.62) {
            fills[k].moveTo(x + h, y);
            fills[k].arc(x, y, h, 0, TAU);
          } else if (level > 0.48) {
            crosses[k].moveTo(x - h, y - h);
            crosses[k].lineTo(x + h, y + h);
            crosses[k].moveTo(x + h, y - h);
            crosses[k].lineTo(x - h, y + h);
          } else if (level > 0.34) {
            lines[k].rect(x - h, y - h, h * 2, h * 2);
          } else if (level > 0.2) {
            lines[k].moveTo(x + h, y);
            lines[k].arc(x, y, h, 0, TAU);
          } else {
            lines[k].moveTo(x, y - h);
            lines[k].lineTo(x + h, y);
            lines[k].lineTo(x, y + h);
            lines[k].lineTo(x - h, y);
            lines[k].closePath();
          }
        }
      }

      ctx.clearRect(0, 0, width, height);
      for (let k = 0; k < 2; k++) {
        ctx.fillStyle = colors[k];
        ctx.strokeStyle = colors[k];
        ctx.fill(fills[k]);
        ctx.lineWidth = Math.max(1, cell * 0.1);
        ctx.stroke(lines[k]);
        ctx.lineWidth = Math.max(1.2, cell * 0.2);
        ctx.stroke(crosses[k]);
      }
    };

    let raf = 0;
    let visible = true;

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      draw(now, dt);
      schedule();
    };

    const schedule = () => {
      if (reduced || raf || !visible || document.hidden || !playRef.current) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (introAt < 0) introAt = performance.now();
      if (reduced) draw(4000, 0);
      else schedule();
    };
    startRef.current = start;

    readColors();
    layout();
    if (playRef.current) start();

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        pointer.col = -1;
        return;
      }
      const col = x / cell;
      const row = y / cell;
      if (pointer.col < 0) {
        pointer.lastCol = col;
        pointer.lastRow = row;
      }
      pointer.col = col;
      pointer.row = row;
      pointer.gain = 0.6;
    };

    const resizeObserver = new ResizeObserver(() => {
      layout();
      if (reduced && playRef.current) draw(4000, 0);
    });
    resizeObserver.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    io.observe(canvas);

    const onVisibility = () => schedule();
    document.addEventListener("visibilitychange", onVisibility);
    if (!coarse && !reduced) window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      startRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
};

export default ShapeGrid;
