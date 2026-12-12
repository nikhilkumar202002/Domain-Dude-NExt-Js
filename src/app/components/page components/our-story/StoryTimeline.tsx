"use client";

import React, { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { GoArrowUpRight, GoArrowRight } from "react-icons/go";
import { storyChapters, storyIntro } from "../../../data/OurStoryData";
import "./OurStory.css";

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------
   Our Story: scroll-driven timeline.
   - the centre rail fills as you scroll, a glowing head rides its tip
   - each chapter's node lights up when the head reaches it
   - the big outlined marker (year / word) fills with colour
   - cards rise in and their content staggers after them
   Reduced motion: everything is shown statically.
------------------------------------------------------- */

const pad = (n: number) => String(n).padStart(2, "0");

const words = (text: string, className: string) =>
  text.split(/\s+/).map((w, i) => (
    <React.Fragment key={i}>
      <span className={className}>{w}</span>{" "}
    </React.Fragment>
  ));

const StoryTimeline = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current!;
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          desktop: "(min-width: 1024px)",
        },
        (ctx) => {
          const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
          if (!motion) return;

          section.classList.add("is-motion");

          /* 1. Opening statement: words light up as it scrolls through */
          gsap.to(".dds-w", {
            color: "#ffffff",
            stagger: 0.1,
            ease: "none",
            scrollTrigger: {
              trigger: ".dds-statement",
              start: "top 85%",
              end: "bottom 45%",
              scrub: true,
            },
          });

          /* 2. Rail fill + glowing head */
          const track = section.querySelector<HTMLElement>(".dds-track")!;
          gsap
            .timeline({
              scrollTrigger: {
                trigger: track,
                start: "top 55%",
                end: "bottom 55%",
                scrub: 0.6,
              },
            })
            .fromTo(".dds-rail-fill", { scaleY: 0 }, { scaleY: 1, ease: "none" }, 0)
            .fromTo(".dds-rail-head", { top: "0%" }, { top: "100%", ease: "none" }, 0);

          /* 3. Per chapter */
          gsap.utils.toArray<HTMLElement>(".dds-ch").forEach((ch) => {
            const card = ch.querySelector<HTMLElement>(".dds-card")!;
            const fill = ch.querySelector<HTMLElement>(".dds-ch-fill");
            const outline = ch.querySelector<HTMLElement>(".dds-ch-outline");
            const flipped = ch.classList.contains("is-flip");

            // node switches on when the rail head passes it
            ScrollTrigger.create({
              trigger: ch,
              start: "top+=32 55%",
              onEnter: () => ch.classList.add("is-active"),
              onLeaveBack: () => ch.classList.remove("is-active"),
            });

            // marker: slides in, then fills with colour bottom-up as you scroll
            if (outline) {
              gsap.from(outline.parentElement, {
                x: desktop ? (flipped ? 80 : -80) : 0,
                y: desktop ? 0 : 30,
                opacity: 0,
                duration: 1.2,
                ease: "power3.out",
                scrollTrigger: { trigger: ch, start: "top 80%", once: true },
              });
            }
            if (fill) {
              gsap.fromTo(
                fill,
                { clipPath: "inset(100% 0% 0% 0%)" },
                {
                  clipPath: "inset(0% 0% 0% 0%)",
                  ease: "none",
                  scrollTrigger: { trigger: ch, start: "top 70%", end: "top 30%", scrub: true },
                }
              );
            }

            // card rises in, tilting back to flat
            const tl = gsap.timeline({
              scrollTrigger: { trigger: card, start: "top 85%", once: true },
            });
            tl.from(card, {
              y: 90,
              opacity: 0,
              rotateX: -10,
              rotateZ: desktop ? (flipped ? -1.5 : 1.5) : 0,
              transformOrigin: "50% 0%",
              duration: 1.2,
              ease: "power4.out",
            }).from(
              card.querySelectorAll("[data-st]"),
              { y: 26, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out" },
              "-=0.85"
            );

            const items = card.querySelectorAll(".dds-svc, .dds-vision li");
            if (items.length) {
              tl.from(
                items,
                { y: 30, opacity: 0, scale: 0.96, duration: 0.7, stagger: 0.06, ease: "power3.out" },
                "-=0.6"
              );
            }

            // CrustnCore → Domain Dude / 2 → 10
            const shift = card.querySelector<HTMLElement>(".dds-shift");
            if (shift) {
              const counter = shift.querySelector<HTMLElement>("[data-count-to]");
              const sTl = gsap.timeline({
                scrollTrigger: { trigger: shift, start: "top 85%", once: true },
              });
              sTl
                .from(shift.querySelector(".dds-shift-from"), { x: -20, opacity: 0, duration: 0.6 })
                .from(
                  shift.querySelector(".dds-shift-arrow"),
                  { scaleX: 0, transformOrigin: "0% 50%", duration: 0.7, ease: "power2.inOut" },
                  "-=0.1"
                )
                .from(
                  shift.querySelector(".dds-shift-to"),
                  { x: 20, opacity: 0, filter: "blur(8px)", duration: 0.8, ease: "power3.out" },
                  "-=0.2"
                )
                .to(
                  shift.querySelector(".dds-shift-from"),
                  { opacity: 0.35, duration: 0.6 },
                  "<"
                );
              if (counter) {
                const from = Number(counter.dataset.countFrom ?? 0);
                const to = Number(counter.dataset.countTo);
                const obj = { v: from };
                counter.textContent = String(from);
                sTl.to(
                  obj,
                  {
                    v: to,
                    duration: 1.4,
                    ease: "power2.out",
                    snap: { v: 1 },
                    onUpdate: () => {
                      counter.textContent = String(obj.v);
                    },
                  },
                  "<"
                );
              }
            }

            // pull quote: words rise one by one
            const qWords = card.querySelectorAll(".dds-qw");
            if (qWords.length) {
              gsap.from(qWords, {
                yPercent: 60,
                opacity: 0,
                duration: 0.8,
                stagger: 0.05,
                ease: "power3.out",
                scrollTrigger: { trigger: card.querySelector(".dds-quote"), start: "top 85%", once: true },
              });
            }

            // ghost marker parallax (desktop only)
            const ghost = ch.querySelector(".dds-ch-ghost");
            if (ghost && desktop) {
              gsap.fromTo(
                ghost,
                { yPercent: 40 },
                {
                  yPercent: -40,
                  ease: "none",
                  scrollTrigger: { trigger: ch, start: "top bottom", end: "bottom top", scrub: true },
                }
              );
            }
          });

          /* 4. Closing */
          const endTl = gsap.timeline({
            scrollTrigger: { trigger: ".dds-end", start: "top 75%", once: true },
          });
          endTl
            .from(".dds-end-node", { scale: 0, duration: 0.8, ease: "back.out(2)" })
            .from(
              ".dds-end-word > span",
              { yPercent: 115, rotate: 3, duration: 1.1, stagger: 0.05, ease: "power4.out" },
              "-=0.4"
            )
            .from(".dds-end [data-st]", { y: 24, opacity: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }, "-=0.7");

          return () => section.classList.remove("is-motion");
        }
      );

      // fonts can shift layout after first paint
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: sectionRef }
  );

  return (
    <section className="dds dds-tl" id="dds-journey" ref={sectionRef} aria-labelledby="dds-tl-title">
      <div className="dds-grain" aria-hidden="true" />

      <div className="container dds-shell">
        <header className="dds-tl-head">
          <span className="dds-eyebrow">The Journey</span>
          <h2 className="sr-only" id="dds-tl-title">
            The Domain Dude journey
          </h2>
          <p className="dds-statement">{words(storyIntro.statement, "dds-w")}</p>
        </header>

        <div className="dds-track">
          <div className="dds-rail" aria-hidden="true">
            <span className="dds-rail-fill" />
            <span className="dds-rail-head" />
          </div>

          <ol className="dds-chapters">
            {storyChapters.map((c, i) => (
              <li key={c.id} className={`dds-ch${i % 2 ? " is-flip" : ""}`}>
                <div className="dds-ch-marker" aria-hidden="true">
                  <span className="dds-ch-ghost">{c.marker}</span>
                  <span className="dds-ch-label">
                    <span className="dds-ch-outline">{c.marker}</span>
                    <span className="dds-ch-fill">{c.marker}</span>
                  </span>
                </div>

                <span className="dds-node" aria-hidden="true">
                  <span />
                </span>

                <article className="dds-card" aria-labelledby={`dds-ch-${c.id}`}>
                  <div className="dds-card-top" data-st>
                    <span className="dds-card-num">Chapter {pad(i + 1)}</span>
                    <span className="dds-card-tag">{c.tag}</span>
                  </div>

                  <h3 className="dds-card-title" id={`dds-ch-${c.id}`} data-st>
                    {c.title}
                    {c.soft && (
                      <>
                        <br />
                        <span className="dds-soft">{c.soft}</span>
                      </>
                    )}
                  </h3>

                  {c.shift && (
                    <div className="dds-shift" aria-label={c.shift.caption}>
                      <div className="dds-shift-row" aria-hidden="true">
                        <span className="dds-shift-from">{c.shift.from}</span>
                        <span className="dds-shift-arrow">
                          <GoArrowRight />
                        </span>
                        <span className="dds-shift-to">
                          {c.shift.count ? (
                            <span
                              data-count-from={c.shift.count.from}
                              data-count-to={c.shift.count.to}
                            >
                              {c.shift.count.to}
                            </span>
                          ) : (
                            c.shift.to
                          )}
                        </span>
                      </div>
                      <span className="dds-shift-caption">{c.shift.caption}</span>
                    </div>
                  )}

                  {c.paragraphs.map((p, j) => (
                    <p key={j} data-st>
                      {p}
                    </p>
                  ))}

                  {c.quote && (
                    <blockquote className="dds-quote">
                      <span className="dds-quote-mark" aria-hidden="true">
                        &ldquo;
                      </span>
                      <p>{words(c.quote, "dds-qw")}</p>
                    </blockquote>
                  )}

                  {c.services && (
                    <ul className="dds-svcs">
                      {c.services.map((s, k) => (
                        <li className="dds-svc" key={s.title}>
                          <span className="dds-svc-num">{pad(k + 1)}</span>
                          <h4>{s.title}</h4>
                          <p>{s.text}</p>
                        </li>
                      ))}
                    </ul>
                  )}

                  {c.vision && (
                    <ol className="dds-vision">
                      {c.vision.map((v, k) => (
                        <li key={k}>
                          <span>{pad(k + 1)}</span>
                          {v}
                        </li>
                      ))}
                    </ol>
                  )}

                  {c.highlight && (
                    <p className="dds-highlight" data-st>
                      {c.highlight}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </div>

        <div className="dds-end">
          <span className="dds-end-node" aria-hidden="true" />
          <h2 className="dds-end-title">
            {"Let's build something meaningful together.".split(" ").map((w, i) => (
              <span className="dds-end-word" key={i}>
                <span>{w}</span>
              </span>
            ))}
          </h2>
          <p className="dds-end-sub" data-st>
            Domain Dude <span className="dds-soft">· Your Digital Growth Partner.</span>
          </p>
          <div data-st>
            <Link href="/contact-us" className="dds-btn">
              <span className="dds-btn-label">
                <span>Start your project</span>
                <span aria-hidden="true">Start your project</span>
              </span>
              <span className="dds-btn-arrow" aria-hidden="true">
                <GoArrowUpRight />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StoryTimeline;
