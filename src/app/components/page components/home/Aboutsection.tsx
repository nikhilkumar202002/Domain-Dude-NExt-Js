"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { GoArrowUpRight } from "react-icons/go";
import "./Aboutsection.css";

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------
   Content
------------------------------------------------------- */
// The statement: plain words light up in reading order as it scrolls past;
// words in the accent part light up in brand blue.
const statementLead =
  "Every brand deserves to be remembered. We plan, design and build websites, brands and digital products.";
const statementAccent = "One team from first idea to launch,";
const statementTail = "so nothing gets lost along the way.";

const team = [
  { src: "/Teams/jithin.jpg", alt: "" },
  { src: "/Teams/jinson.jpg", alt: "" },
  { src: "/Teams/devan.jpg", alt: "" },
  { src: "/Teams/jasmin.jpg", alt: "" },
];

type Card = { no: string; title: string; soft: string; text: string; art: React.ReactNode };

const cards: Card[] = [
  {
    no: "01",
    title: "Strategy.",
    soft: "Planned before it's built.",
    text: "We start with your goals, your audience and your market, so every page has a job to do.",
    art: (
      <>
        <circle cx="24" cy="24" r="18" />
        <circle cx="24" cy="24" r="10" />
        <path d="M24 24l12-12M30 12h6v6" />
      </>
    ),
  },
  {
    no: "02",
    title: "Brand & UI design.",
    soft: "Interfaces with character.",
    text: "Clear flows and a look that's unmistakably yours, on phone, tablet and desktop.",
    art: (
      <>
        <rect x="4" y="8" width="30" height="22" rx="3" />
        <rect x="30" y="18" width="14" height="24" rx="3" />
        <path d="M12 38h14M19 30v8" />
      </>
    ),
  },
  {
    no: "03",
    title: "Development.",
    soft: "Fast, secure, built to grow.",
    text: "Modern code that loads fast, ranks well and stays easy to update long after launch.",
    art: (
      <>
        <path d="M16 14L6 24l10 10" />
        <path d="M32 14l10 10-10 10" />
        <path d="M27 8l-6 32" />
      </>
    ),
  },
  {
    no: "04",
    title: "SEO & growth.",
    soft: "Found by the right people.",
    text: "Search, analytics and campaigns that turn visitors into customers, month after month.",
    art: (
      <>
        <path d="M6 40h36" />
        <path d="M8 32l10-10 8 8 14-16" />
        <path d="M32 14h8v8" />
      </>
    ),
  },
];

const services = [
  "Web Design",
  "Web Development",
  "Branding",
  "UI / UX",
  "E-commerce",
  "SEO",
  "Social Media",
  "Performance Marketing",
  "Content",
  "Domains & Hosting",
  "Maintenance",
];

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */
const splitWords = (text: string, accent = false, startKey = 0) =>
  text.split(/\s+/).filter(Boolean).map((word, i) => (
    <React.Fragment key={startKey + i}>
      <span className={`dda-w${accent ? " dda-w--accent" : ""}`}>{word}</span>{" "}
    </React.Fragment>
  ));

/* -------------------------------------------------------
   Section
------------------------------------------------------- */
const Aboutsection = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const statementRef = useRef<HTMLParagraphElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current!;
      const statement = statementRef.current!;
      const words = Array.from(statement.querySelectorAll<HTMLElement>(".dda-w"));
      const revealables = Array.from(section.querySelectorAll<HTMLElement>("[data-reveal]"));
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        words.forEach((w) => w.classList.add("is-lit"));
        revealables.forEach((el) => el.classList.add("is-in"));
        return;
      }

      section.classList.add("is-ready");

      // 1. Statement sweep: words light up in reading order while the
      // paragraph moves from 85% down the screen to 35%.
      let lastLit = -1;
      ScrollTrigger.create({
        trigger: statement,
        start: "top 85%",
        end: "bottom 35%",
        onUpdate: (self) => {
          const lit = Math.round(self.progress * words.length);
          if (lit === lastLit) return;
          lastLit = lit;
          words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
        },
      });

      // 2. Cards fade up once, staggered by --d, and their line art draws in.
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
      );
      revealables.forEach((el) => io.observe(el));

      return () => io.disconnect();
    },
    { scope: sectionRef }
  );

  return (
    <section
      className="dda about-scroll-section"
      id="about-section"
      ref={sectionRef}
      aria-labelledby="dda-title"
    >
      <div className="dda-grain" aria-hidden="true" />
      <div className="container dda-shell">
        <span className="dda-eyebrow">About Domain Dude</span>
        <h2 className="sr-only" id="dda-title">
          About Domain Dude
        </h2>

        <p className="dda-statement" ref={statementRef}>
          {splitWords(statementLead, false, 0)}
          {splitWords(statementAccent, true, 100)}
          {splitWords(statementTail, false, 200)}
        </p>

        <div className="dda-bento">
          {/* Lead card */}
          <article className="dda-card dda-card--lead" data-reveal>
            <div className="dda-avatars" role="img" aria-label="The Domain Dude team">
              {team.map((m) => (
                <span key={m.src} className="dda-avatar">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.src} alt={m.alt} width={128} height={128} loading="lazy" />
                </span>
              ))}
              <span className="dda-avatar dda-avatar--count">+</span>
            </div>
            <div className="dda-lead-copy">
              <h3 className="dda-narrative">
                One team.
                <br />
                <span className="dda-soft">From first idea to launch.</span>
              </h3>
              <p>
                Domain Dude is a creative digital studio. You talk to the people who plan, design
                and build your project, from the first call to the handover and beyond.
              </p>
            </div>
            <div className="dda-foot">
              <Link href="/about" className="dda-btn">
                <span className="dda-btn-label">
                  <span>More about us</span>
                  <span aria-hidden="true">More about us</span>
                </span>
                <span className="dda-btn-arrow" aria-hidden="true">
                  <GoArrowUpRight />
                </span>
              </Link>
            </div>
          </article>

          {/* Numbered cards */}
          {cards.map((c, i) => (
            <article
              key={c.no}
              className="dda-card"
              data-reveal
              style={{ "--d": i + 1 } as React.CSSProperties}
            >
              <span className="dda-card-num">{c.no}</span>
              <h3 className="dda-heading">
                {c.title}
                <br />
                <span className="dda-soft">{c.soft}</span>
              </h3>
              <p>{c.text}</p>
              <svg
                className="dda-card-art"
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {c.art}
              </svg>
            </article>
          ))}

          {/* Full-width marquee card */}
          <article className="dda-card dda-card--full" data-reveal>
            <h3 className="dda-heading">
              What we do.
              <br />
              <span className="dda-soft">Everything your brand needs online.</span>
            </h3>
            <div className="dda-marquee" aria-label="Our services">
              {[0, 1].map((n) => (
                <ul key={n} className="dda-marquee-track" aria-hidden={n === 1 ? true : undefined}>
                  {services.map((s) => (
                    <li key={s} className="dda-chip">
                      {s}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default Aboutsection;
