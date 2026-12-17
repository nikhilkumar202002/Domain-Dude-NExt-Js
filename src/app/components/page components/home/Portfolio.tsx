"use client";

import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import MainButton from "../../common/MainButton";
import { portfolioVideos, type PortfolioVideo } from "../../../data/PortfolioVideos";
import "./Home.css";

const projects = portfolioVideos;

const PortfolioCard = ({ project }: { project: PortfolioVideo }) => {
  const reduceMotion = useReducedMotion();

  return (
    <Link href="/works" className="portfolio-grid-card" aria-label={`${project.title} project`}>
      <div
        className="portfolio-grid-image"
        style={{ aspectRatio: `${project.width} / ${project.height}` }}
      >
        <video
          src={project.video}
          autoPlay={!reduceMotion}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <span>View ↗</span>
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
