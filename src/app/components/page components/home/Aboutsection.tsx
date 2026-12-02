"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { GoArrowUpRight } from "react-icons/go";
import "./Aboutsection.css";

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------
   Content
------------------------------------------------------- */
type Token =
  | { type: "word"; text: string; accent?: "blue" | "script" }
  | { type: "pill" };

const statement: Token[] = [
  { type: "word", text: "We" },
  { type: "word", text: "are" },
  { type: "word", text: "a" },
  { type: "word", text: "creative" },
  { type: "word", text: "digital" },
  { type: "word", text: "studio" },
  { type: "pill" },
  { type: "word", text: "building" },
  { type: "word", text: "brands,", accent: "blue" },
  { type: "word", text: "websites", accent: "blue" },
  { type: "word", text: "&" },
  { type: "word", text: "products", accent: "blue" },
  { type: "word", text: "people" },
  { type: "word", text: "love", accent: "script" },
  { type: "word", text: "to" },
  { type: "word", text: "remember." },
];

const headingLines = ["Strategy, design & code —", "crafted under one roof."];

const pillars = [
  { no: "01", title: "Strategy", desc: "Clear goals, sharp positioning." },
  { no: "02", title: "Design", desc: "Interfaces with character." },
  { no: "03", title: "Development", desc: "Fast, scalable, built to grow." },
];

const VIDEO_SRC = "/videos/domaindude-video.mp4";

/* -------------------------------------------------------
   Framer: magnetic CTA
------------------------------------------------------- */
const MagneticCta: React.FC<{ href: string; label: string }> = ({ href, label }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.35);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className="abx-cta-magnet"
      style={{ x: sx, y: sy }}
      onMouseMove={onMove}
      onMouseLeave={reset}
    >
      <Link href={href} className="abx-cta">
        <motion.span
          className="abx-cta-fill"
          initial={{ scale: 0 }}
          whileHover={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
        />
        <span className="abx-cta-label">{label}</span>
        <span className="abx-cta-icon">
          <GoArrowUpRight />
        </span>
      </Link>
    </motion.div>
  );
};

/* -------------------------------------------------------
   Framer: rotating badge
------------------------------------------------------- */
const RotatingBadge = () => {
  const text = "SCROLL TO EXPLORE • DOMAIN DUDE • ";
  return (
    <div className="abx-badge" aria-hidden="true">
      <motion.svg
        viewBox="0 0 120 120"
        className="abx-badge-ring"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, ease: "linear", duration: 14 }}
      >
        <defs>
          <path id="abx-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text>
          <textPath href="#abx-circle" textLength="289">
            {text}
          </textPath>
        </text>
      </motion.svg>
      <motion.span
        className="abx-badge-arrow"
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
      >
        ↓
      </motion.span>
    </div>
  );
};

/* -------------------------------------------------------
   Section
------------------------------------------------------- */
const Aboutsection = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(sectionRef);
      const words = q(".abx-word-inner");
      const mm = gsap.matchMedia();

      /* ---------- Desktop / tablet: pinned scroll story ---------- */
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const pin = pinRef.current!;
          const pill = pillRef.current!;
          const reveal = revealRef.current!;

          // Clip-path geometry, measured relative to the pinned stage
          const box = { t: 0, r: 0, b: 0, l: 0, rad: 999 };
          const applyClip = () => {
            reveal.style.clipPath = `inset(${box.t}px ${box.r}px ${box.b}px ${box.l}px round ${box.rad}px)`;
          };
          const pillInset = () => {
            const s = pin.getBoundingClientRect();
            const p = pill.getBoundingClientRect();
            return {
              t: p.top - s.top,
              r: s.right - p.right,
              b: s.bottom - p.bottom,
              l: p.left - s.left,
              w: p.width,
            };
          };

          const pillIndex = statement.findIndex((t) => t.type === "pill");
          const wordStagger = 0.18;

          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: () => `+=${window.innerHeight * 3.4}`,
              pin: pin,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onRefresh: applyClip,
              onUpdate: applyClip,
            },
          });

          // 1. word-by-word statement reveal
          tl.fromTo(
            words,
            { opacity: 0.12, yPercent: 35 },
            { opacity: 1, yPercent: 0, duration: 0.5, stagger: wordStagger, ease: "power1.out" },
            0
          );

          // 1b. pill opens (from zero width at its centre) as the sentence reaches it
          tl.fromTo(
            box,
            {
              t: () => pillInset().t,
              b: () => pillInset().b,
              l: () => pillInset().l + pillInset().w / 2,
              r: () => pillInset().r + pillInset().w / 2,
              rad: 999,
            },
            {
              t: () => pillInset().t,
              b: () => pillInset().b,
              l: () => pillInset().l,
              r: () => pillInset().r,
              duration: 0.6,
              ease: "power2.out",
              onUpdate: applyClip,
            },
            pillIndex * wordStagger
          );

          const wordsDone = words.length * wordStagger + 0.5;

          // 2. pill → full-screen portal
          tl.addLabel("portal", wordsDone + 0.3)
            .to(box, { t: 0, r: 0, b: 0, l: 0, rad: 0, duration: 1.4, ease: "power2.inOut", onUpdate: applyClip }, "portal")
            .fromTo(q(".abx-reveal-video"), { scale: 1.35 }, { scale: 1, duration: 1.4, ease: "power2.inOut" }, "portal")
            .to(q(".abx-statement"), { scale: 0.9, opacity: 0, filter: "blur(8px)", duration: 1, ease: "power2.in" }, "portal")
            .to(q(".abx-eyebrow, .abx-badge"), { opacity: 0, y: -30, duration: 0.6 }, "portal")
            .fromTo(q(".abx-reveal-shade"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, "portal+=0.9");

          // 3. about content over the video
          tl.addLabel("content", "portal+=1.2")
            .fromTo(q(".abx-reveal-eyebrow"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4 }, "content")
            .fromTo(
              q(".abx-line-inner"),
              { yPercent: 110, rotate: 3 },
              { yPercent: 0, rotate: 0, duration: 0.7, stagger: 0.15, ease: "power3.out" },
              "content+=0.1"
            )
            .fromTo(q(".abx-reveal-text"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 }, "content+=0.4")
            .fromTo(
              q(".abx-pillar"),
              { opacity: 0, x: 60 },
              { opacity: 1, x: 0, duration: 0.6, stagger: 0.15, ease: "power2.out" },
              "content+=0.3"
            )
            .fromTo(q(".abx-pillar-line"), { scaleX: 0 }, { scaleX: 1, duration: 0.6, stagger: 0.15 }, "content+=0.4")
            .fromTo(q(".abx-cta-wrap"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, "content+=0.8")
            .to({}, { duration: 0.8 }); // hold before un-pinning

          return () => {
            reveal.style.clipPath = "";
          };
        }
      );

      /* ---------- Mobile: no pin, lighter reveals ---------- */
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          words,
          { opacity: 0.12, yPercent: 35 },
          {
            opacity: 1,
            yPercent: 0,
            stagger: 0.1,
            ease: "none",
            scrollTrigger: {
              trigger: q(".abx-statement")[0],
              start: "top 85%",
              end: "bottom 45%",
              scrub: 1,
            },
          }
        );

        gsap.from(q(".abx-reveal"), {
          clipPath: "inset(12% 12% 12% 12% round 32px)",
          ease: "none",
          scrollTrigger: { trigger: q(".abx-reveal")[0], start: "top 90%", end: "top 30%", scrub: 1 },
        });

        gsap.from(q(".abx-line-inner, .abx-reveal-text, .abx-pillar, .abx-cta-wrap"), {
          yPercent: 40,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: q(".abx-reveal-content")[0], start: "top 75%" },
        });
      });
    },
    { scope: sectionRef }
  );

  let wordKey = 0;

  return (
    <section className="abx about-scroll-section" id="about-section" ref={sectionRef} aria-labelledby="abx-title">
      <div className="abx-pin" ref={pinRef}>
        <div className="abx-grid-bg" aria-hidden="true" />
        <div className="abx-glow" aria-hidden="true" />

        {/* ---------- Stage: statement ---------- */}
        <div className="container abx-stage">
          <motion.div
            className="abx-eyebrow"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="abx-dot" />
            About Domain Dude
            <motion.span
              className="abx-eyebrow-line"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </motion.div>

          <h2 className="abx-statement" id="abx-title">
            {statement.map((tok, i) =>
              tok.type === "pill" ? (
                <span key={`pill-${i}`} className="abx-pill" ref={pillRef} aria-hidden="true" />
              ) : (
                <span
                  key={`w-${wordKey++}`}
                  className={`abx-word${tok.accent ? ` abx-word--${tok.accent}` : ""}`}
                >
                  <span className="abx-word-inner">{tok.text}</span>
                </span>
              )
            )}
          </h2>

          <RotatingBadge />
        </div>

        {/* ---------- Portal: video + about content ---------- */}
        <div className="abx-reveal" ref={revealRef}>
          <video
            className="abx-reveal-video"
            src={VIDEO_SRC}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
          <div className="abx-reveal-shade" aria-hidden="true" />

          <div className="container abx-reveal-content">
            <div className="abx-reveal-left">
              <span className="abx-reveal-eyebrow">( Who we are )</span>
              <h3 className="abx-reveal-heading">
                {headingLines.map((line) => (
                  <span key={line} className="abx-line">
                    <span className="abx-line-inner">{line}</span>
                  </span>
                ))}
              </h3>
              <p className="abx-reveal-text">
                Domain Dude partners with ambitious businesses to plan, design and build digital
                experiences that look sharp, load fast and drive real growth.
              </p>
              <div className="abx-cta-wrap">
                <MagneticCta href="/about" label="More about us" />
              </div>
            </div>

            <ul className="abx-pillars">
              {pillars.map((p) => (
                <li key={p.no} className="abx-pillar">
                  <motion.div
                    className="abx-pillar-inner"
                    initial="rest"
                    whileHover="hover"
                    animate="rest"
                  >
                    <span className="abx-pillar-no">{p.no}</span>
                    <div className="abx-pillar-body">
                      <motion.h4
                        className="abx-pillar-title"
                        variants={{ rest: { x: 0 }, hover: { x: 10 } }}
                        transition={{ type: "spring", stiffness: 300, damping: 22 }}
                      >
                        {p.title}
                      </motion.h4>
                      <p className="abx-pillar-desc">{p.desc}</p>
                    </div>
                    <motion.span
                      className="abx-pillar-arrow"
                      variants={{ rest: { rotate: 0, opacity: 0.4 }, hover: { rotate: 45, opacity: 1 } }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      <GoArrowUpRight />
                    </motion.span>
                  </motion.div>
                  <span className="abx-pillar-line" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Aboutsection;
