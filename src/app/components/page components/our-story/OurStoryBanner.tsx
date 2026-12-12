"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { usePreloader } from "../../../context/PreloaderContext";
import { storyIntro } from "../../../data/OurStoryData";
import ShapeGrid from "./ShapeGrid";
import "./OurStory.css";

gsap.registerPlugin(ScrollTrigger);

const ACCENT_WORDS = 3;
const PIXEL = 10;

type Highlight = {
  state: { p: number };
  render: () => void;
  layout: () => void;
};

const createHighlight = (canvas: HTMLCanvasElement): Highlight => {
  const ctx = canvas.getContext("2d")!;
  const state = { p: 0 };
  let cells: { x: number; y: number; t: number }[] = [];
  let w = 0;
  let h = 0;
  let color = "#0054ff";

  const render = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color;
    for (const c of cells)
      if (c.t <= state.p) ctx.fillRect(c.x, c.y, PIXEL, PIXEL);
  };

  const layout = () => {
    w = Math.max(1, canvas.offsetWidth);
    h = Math.max(1, canvas.offsetHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    color =
      getComputedStyle(canvas).getPropertyValue("--primary").trim() || color;
    const cols = Math.ceil(w / PIXEL);
    const rows = Math.ceil(h / PIXEL);
    cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = c / cols + (Math.random() - 0.5) * 0.35;
        cells.push({
          x: c * PIXEL,
          y: r * PIXEL,
          t: Math.min(1, Math.max(0.02, t)),
        });
      }
    }
    render();
  };

  layout();
  return { state, render, layout };
};

const OurStoryBanner = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const { isPreloaderComplete } = usePreloader();

  const words = storyIntro.title.split(" ");

  useGSAP(
    () => {
      const section = sectionRef.current!;
      const canvases = gsap.utils.toArray<HTMLCanvasElement>(
        ".dds-hl",
        section,
      );
      const highlights = canvases.map(createHighlight);
      const ro = new ResizeObserver(() =>
        highlights.forEach((hl) => hl.layout()),
      );
      canvases.forEach((c) => ro.observe(c));

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        highlights.forEach((hl) => {
          hl.state.p = 1;
          hl.render();
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power4.out" },
        });
        tl.from(
          ".dds-hero-word > span",
          { yPercent: 115, rotate: 4, duration: 1.2, stagger: 0.05 },
          0.3,
        ).from(
          ".dds-hero-sub",
          { y: 30, opacity: 0, duration: 1, ease: "power3.out" },
          "-=0.8",
        );

        highlights.forEach((hl, i) => {
          hl.state.p = 0;
          hl.render();
          tl.to(
            hl.state,
            { p: 1, duration: 0.7, ease: "none", onUpdate: hl.render },
            0.95 + i * 0.12,
          );
        });
        introRef.current = tl;

        const scrub = {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        };
        gsap.to(".dds-hero-copy", {
          scale: 0.88,
          yPercent: -12,
          opacity: 0,
          filter: "blur(8px)",
          ease: "none",
          scrollTrigger: scrub,
        });
        gsap.to(".dds-shape-grid", {
          yPercent: 18,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: scrub,
        });

        return () => {
          introRef.current = null;
        };
      });

      return () => ro.disconnect();
    },
    { scope: sectionRef },
  );

  useEffect(() => {
    if (isPreloaderComplete) introRef.current?.play();
  }, [isPreloaderComplete]);

  return (
    <section
      className="dds dds-hero"
      ref={sectionRef}
      aria-labelledby="dds-hero-title"
    >
      <ShapeGrid play={isPreloaderComplete} className="dds-shape-grid" />

      <div className="container dds-hero-copy">
        <h1 className="dds-hero-title" id="dds-hero-title">
          {words.map((word, i) => {
            const accent = i >= words.length - ACCENT_WORDS;
            return (
              <span
                className={`dds-hero-word${accent ? " is-accent" : ""}`}
                key={i}
              >
                {accent && <canvas className="dds-hl" aria-hidden="true" />}
                <span>{word}</span>
              </span>
            );
          })}
        </h1>
        <p className="dds-hero-sub">{storyIntro.subtitle}</p>
      </div>
    </section>
  );
};

export default OurStoryBanner;
