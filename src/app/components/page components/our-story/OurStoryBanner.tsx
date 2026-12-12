"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { usePreloader } from "../../../context/PreloaderContext";
import { storyIntro } from "../../../data/OurStoryData";
import "./OurStory.css";

gsap.registerPlugin(ScrollTrigger);

const ACCENT_WORDS = 3;

const OurStoryBanner = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const { isPreloaderComplete } = usePreloader();

  const words = storyIntro.title.split(" ");

  useGSAP(
    () => {
      const section = sectionRef.current!;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".dds-bubble").forEach((b) => {
          gsap.to(b, {
            x: () => gsap.utils.random(-25, 25) * (window.innerWidth / 100),
            y: () => gsap.utils.random(-20, 20) * (window.innerHeight / 100),
            scale: () => gsap.utils.random(0.8, 1.3),
            duration: () => gsap.utils.random(12, 20),
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            repeatRefresh: true,
          });
        });

        const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
        tl.from(".dds-bubble", { opacity: 0, duration: 2, stagger: 0.4, ease: "power1.out" }, 0)
          .from(
            ".dds-hero-word > span",
            { yPercent: 115, rotate: 4, duration: 1.2, stagger: 0.05 },
            0.3
          )
          .from(".dds-hero-sub", { y: 30, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.8");
        introRef.current = tl;

        const scrub = { trigger: section, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".dds-hero-copy", {
          scale: 0.88,
          yPercent: -12,
          opacity: 0,
          filter: "blur(8px)",
          ease: "none",
          scrollTrigger: scrub,
        });
        gsap.to(".dds-bubbles", { yPercent: 25, ease: "none", scrollTrigger: scrub });

        return () => {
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
      <div className="dds-bubbles" aria-hidden="true">
        <span className="dds-bubble dds-bubble--1" />
        <span className="dds-bubble dds-bubble--2" />
        <span className="dds-bubble dds-bubble--3" />
      </div>
      <div className="dds-grain" aria-hidden="true" />

      <div className="container dds-hero-copy">
        <h1 className="dds-hero-title" id="dds-hero-title">
          {words.map((word, i) => (
            <span
              className={`dds-hero-word${i >= words.length - ACCENT_WORDS ? " is-accent" : ""}`}
              key={i}
            >
              <span>{word}</span>
            </span>
          ))}
        </h1>
        <p className="dds-hero-sub">{storyIntro.subtitle}</p>
      </div>
    </section>
  );
};

export default OurStoryBanner;
