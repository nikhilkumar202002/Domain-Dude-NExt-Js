"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { portfolioData } from "../../../data/PortfolioData";
import MainButton from "../../common/MainButton";
import "./Home.css";

// Even count so the 2-column grid has no orphan card
const projects = portfolioData.slice(0, 8);

type Project = (typeof portfolioData)[number];

const PortfolioCard = ({ project }: { project: Project }) => {
  const imageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ["start end", "end start"],
  });

  // Inner layer is 124% tall, so ±9% of its height stays inside the frame
  const y = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);

  return (
    <Link href="/works" className="portfolio-grid-card">
      <div ref={imageRef} className="portfolio-grid-image">
        <motion.div
          className="portfolio-grid-parallax"
          style={{ y: reduceMotion ? 0 : y }}
        >
          <Image
            src={project.image}
            alt={`${project.title} project`}
            fill
            sizes="(max-width: 720px) 100vw, 50vw"
          />
        </motion.div>
        <span>View ↗</span>
      </div>
      <div className="portfolio-grid-card-content">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
      </div>
    </Link>
  );
};

const Portfolio = () => (
  <section className="portfolio-grid-section">
    <div className="container">
      <div className="portfolio-grid-header">
        <h2>Our Works</h2>
      </div>

      <div className="portfolio-grid">
        {projects.map((project) => (
          <PortfolioCard key={project.id} project={project} />
        ))}
      </div>

      <div className="portfolio-grid-button">
        <MainButton label="View All Projects" href="/works" size="lg" />
      </div>
    </div>
  </section>
);

export default Portfolio;
