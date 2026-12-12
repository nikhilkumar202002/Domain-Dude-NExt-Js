"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { GoArrowDown } from "react-icons/go";
import { usePreloader } from "../../../context/PreloaderContext";
import { storyIntro } from "../../../data/OurStoryData";
import "./OurStory.css";

gsap.registerPlugin(ScrollTrigger);

const milestones = ["2014", "2022", "Today"];

const OurStoryBanner = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const { isPreloaderComplete } = usePreloader();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Intro: built paused, played once the site preloader has finished.
        const tl = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
        tl.from(".dds-hero-glow", { scale: 0.4, opacity: 0, duration: 2.4, ease: "power2.out" }, 0)
          .from(".dds-hero-eyebrow", { y: 20, opacity: 0, duration: 0.9 }, 0.1)
          .from(
            ".dds-hero-word > span",
            { yPercent: 115, rotate: 4, duration: 1.3, stagger: 0.055 },
            0.2
          )
          .from(".dds-hero-sub", { y: 30, opacity: 0, duration: 1.1, ease: "power3.out" }, "-=0.9")
          .from(".dds-hero-line", { scaleX: 0, duration: 1.4, ease: "power3.inOut" }, "-=0.8")
          .from(
            ".dds-hero-stop",
            { y: 24, opacity: 0, duration: 0.8, stagger: 0.18, ease: "power3.out" },
            "<0.2"
          )
          .from(".dds-hero-cue", { y: 16, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.4");
        introRef.current = tl;

        // Scroll away: the copy drifts up and fades, the glow sinks behind it.
        gsap.to(".dds-hero-inner", {
          yPercent: -18,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.to(".dds-hero-glow", {
          yPercent: 30,
          scale: 1.25,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });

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
      <div className="dds-grain" aria-hidden="true" />
      <div className="dds-hero-glow" aria-hidden="true" />

      <div className="container dds-hero-inner">
        <span className="dds-eyebrow dds-hero-eyebrow">{storyIntro.eyebrow}</span>

        <h1 className="dds-hero-title" id="dds-hero-title">
          {storyIntro.title.split(" ").map((word, i) => (
            <span className="dds-hero-word" key={i}>
              <span>{word}</span>
            </span>
          ))}
        </h1>

        <p className="dds-hero-sub">{storyIntro.subtitle}</p>

        <div className="dds-hero-path" aria-hidden="true">
          <span className="dds-hero-line" />
          {milestones.map((m) => (
            <span className="dds-hero-stop" key={m}>
              <i />
              {m}
            </span>
          ))}
        </div>

        <a href="#dds-journey" className="dds-hero-cue">
          <span className="dds-hero-cue-icon">
            <GoArrowDown />
          </span>
          Follow the journey
        </a>
      </div>
    </section>
  );
};

export default OurStoryBanner;
