"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import GridLines from "../../common/GridLines";
import { usePreloader } from "../../../context/PreloaderContext";
import { storyIntro } from "../../../data/OurStoryData";
import "./OurStory.css";

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------
   Our Story banner: editorial split layout.
   - the Domain Dude mark sits oversized top-right, its three pieces
     fly in and lock together, then follow the cursor at different depths
   - headline anchored bottom-left, words rise out of masks
   - a hairline rule draws across, subtitle settles under it on the right
   - on scroll the mark's pieces drift apart and turn
------------------------------------------------------- */

// The three pieces of the brand mark (from assets/dd-object-02.svg)
const MARK_VIEWBOX = "8 4 294 211";
const markParts = [
  {
    key: "arch",
    fill: "#0055ff",
    depth: 18,
    d: "M94.95,112.19c-.03-.91-.04-1.82-.04-2.74,0-41.6,24.6-77.42,59.97-93.6-12.89-5.89-27.22-9.18-42.3-9.18C56.1,6.68,10.31,52.69,10.31,109.45c0,.92.01,1.83.04,2.74h-.04v100.04h84.61v-100.04h.04Z",
  },
  {
    key: "d",
    fill: "#97e5ff",
    depth: 34,
    d: "M197.19,6.68c-15.09,0-29.41,3.29-42.31,9.18,35.38,16.17,59.98,52,59.98,93.6,0,56.6-45.52,102.5-101.78,102.77h0s84.61,0,84.61,0h0c56.26-.28,101.78-46.18,101.78-102.78S253.68,6.68,197.19,6.68Z",
  },
  {
    key: "core",
    fill: "#00aaff",
    depth: 56,
    d: "M214.86,109.45c0-41.6-24.6-77.42-59.98-93.6-35.38,16.17-59.97,52-59.97,93.6,0,.92.01,1.83.04,2.74h-.04v100.04h18.17c56.26-.28,101.78-46.18,101.78-102.78Z",
  },
];

const OurStoryBanner = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const { isPreloaderComplete } = usePreloader();

  useGSAP(
    () => {
      const section = sectionRef.current!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const parts = gsap.utils.toArray<HTMLElement>(".dds-mark-part");

        /* Intro: built paused, played once the site preloader has finished */
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
        tl.from(".dds-hero-grid > span", {
          scaleY: 0,
          transformOrigin: "50% 0%",
          duration: 1.6,
          stagger: 0.08,
          ease: "power3.inOut",
        }, 0)
          .from(".dds-hero-glow", { scale: 0.3, opacity: 0, duration: 2.4, ease: "power2.out" }, 0.1)
          // brand mark assembles: arch rises, D sweeps in, core drops into the gap
          .from(".dds-mark-arch", { yPercent: 70, opacity: 0, duration: 1.4 }, 0.3)
          .from(".dds-mark-d", { xPercent: 45, rotate: 25, opacity: 0, duration: 1.5 }, 0.45)
          .from(
            ".dds-mark-core",
            { yPercent: -60, scale: 0.6, opacity: 0, duration: 1.3, ease: "back.out(1.6)" },
            0.9
          )
          .from(
            ".dds-hero-word > span",
            { yPercent: 115, rotate: 4, duration: 1.3, stagger: 0.05 },
            0.5
          )
          .from(".dds-hero-rule", { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, 0.9)
          .from(".dds-hero-sub", { y: 30, opacity: 0, duration: 1.1, ease: "power3.out" }, 1.3);
        introRef.current = tl;

        /* Cursor parallax: each piece follows at its own depth */
        const movers = parts.map((el) => ({
          depth: Number(el.dataset.depth) || 20,
          x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * m.depth);
            m.y(ny * m.depth);
          });
        };
        section.addEventListener("pointermove", onMove);

        /* Scroll away: pieces drift apart, copy lifts and fades */
        const scrub = {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        };
        gsap.to(".dds-mark", { rotate: -12, scale: 1.15, yPercent: 20, ease: "none", scrollTrigger: scrub });
        gsap.to(".dds-mark-arch .dds-mark-svg", { xPercent: -14, yPercent: 10, ease: "none", scrollTrigger: scrub });
        gsap.to(".dds-mark-d .dds-mark-svg", { xPercent: 16, yPercent: -8, ease: "none", scrollTrigger: scrub });
        gsap.to(".dds-mark-core .dds-mark-svg", { yPercent: 24, rotate: 18, ease: "none", scrollTrigger: scrub });
        gsap.to(".dds-hero-copy", { yPercent: -30, opacity: 0.1, ease: "none", scrollTrigger: scrub });
        gsap.to(".dds-hero-glow", { yPercent: 30, scale: 1.3, ease: "none", scrollTrigger: scrub });

        return () => {
          section.removeEventListener("pointermove", onMove);
          introRef.current = null;
        };
      });
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    if (isPreloaderComplete) introRef.current?.play();
  }, [isPreloaderComplete]);

  return (
    <section className="dds dds-hero" ref={sectionRef} aria-labelledby="dds-hero-title">
      <GridLines className="dds-hero-grid" lineCount={5} opacity={0.08} maxWidth="none" />
      <div className="dds-grain" aria-hidden="true" />
      <div className="dds-hero-glow" aria-hidden="true" />

      <div className="dds-mark" aria-hidden="true">
        {markParts.map((p) => (
          <div key={p.key} className={`dds-mark-part dds-mark-${p.key}`} data-depth={p.depth}>
            <svg className="dds-mark-svg" viewBox={MARK_VIEWBOX}>
              <path d={p.d} fill={p.fill} />
            </svg>
          </div>
        ))}
      </div>

      <div className="container dds-hero-copy">
        <h1 className="dds-hero-title" id="dds-hero-title">
          {storyIntro.title.split(" ").map((word, i) => (
            <span className="dds-hero-word" key={i}>
              <span>{word}</span>
            </span>
          ))}
        </h1>

        <div className="dds-hero-foot">
          <span className="dds-hero-rule" aria-hidden="true" />
          <p className="dds-hero-sub">{storyIntro.subtitle}</p>
        </div>
      </div>
    </section>
  );
};

export default OurStoryBanner;
