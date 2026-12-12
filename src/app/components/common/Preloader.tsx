"use client";

import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { usePreloader } from "../../context/PreloaderContext";
import "./Preloader.css";

const Preloader: React.FC = () => {
  const [isComplete, setIsComplete] = useState(false);
  const { setIsPreloaderComplete } = usePreloader();
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isComplete) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isComplete]);

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const word1 = overlay.querySelector<HTMLElement>(".word-1");
    const word2 = overlay.querySelector<HTMLElement>(".word-2");
    const word3 = overlay.querySelector<HTMLElement>(".word-3");

    if (!word1 || !word2 || !word3) return;

    const ctx = gsap.context(() => {
      gsap.set([word1, word2, word3], {
        y: "125%",
        opacity: 0,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          setIsComplete(true);
        },
      });

      tl.to(
        word1,
        {
          y: "0%",
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
        },
        0.15,
      );

      tl.to(
        word2,
        {
          y: "0%",
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
        },
        0.85,
      );

      tl.to(
        word3,
        {
          y: "0%",
          opacity: 1,
          duration: 0.8,
          ease: "power3.out",
        },
        1.5,
      );

      tl.to(
        [word1, word2, word3],
        {
          y: "-35%",
          opacity: 0.85,
          duration: 0.75,
          ease: "power3.in",
        },
        2.7,
      );

      tl.to(
        overlay,
        {
          yPercent: -100,
          duration: 0.95,
          ease: "power4.inOut",
          onStart: () => {
            setIsPreloaderComplete(true);
            if (typeof window !== "undefined") {
              window.dispatchEvent(new CustomEvent("preloaderComplete"));
            }
          },
        },
        2.8,
      );
    }, overlay);

    return () => ctx.revert();
  }, []);

  if (isComplete) return null;

  return (
    <div
      ref={overlayRef}
      className="preloader-overlay"
      aria-label="Loading animation"
      role="status"
    >
      <div className="preloader-track">
        <div className="preloader-mask">
          <span
            className="preloader-word word-1 word-black"
            style={{ opacity: 0, transform: "translateY(125%)" }}
          >
            Design.
          </span>
        </div>

        <div className="preloader-mask">
          <span
            className="preloader-word word-2 word-primary"
            style={{ opacity: 0, transform: "translateY(125%)" }}
          >
            Develop.
          </span>
        </div>

        <div className="preloader-mask">
          <span
            className="preloader-word word-3 word-black"
            style={{ opacity: 0, transform: "translateY(125%)" }}
          >
            Deliver.
          </span>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
