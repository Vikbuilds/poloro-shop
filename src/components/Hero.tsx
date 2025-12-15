/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CameraDoodleOne, CameraDoodleTwo, FilmRollDoodle, PhotoStackDoodle, FlashDoodle, LensFilterDoodle, InstantPhotoDoodle } from './Doodles';
import './Hero.css';

const Hero: React.FC = () => {
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setOffsetY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <section className="hero-editorial">
      <nav className="hero-nav">
        <div className="nav-pill">
          <img src="/poloro-logo.png" alt="Poloro Logo" className="logo-img" />
          <span className="nav-links">
            <a href="/about">About</a>
            <a href="#how-it-works">How it works</a>
            <a href="#gallery">Gallery</a>
          </span>
        </div>
      </nav>

      {/* Peerlist Badge */}
      <a
        href="https://peerlist.io/vikasacharya/project/poloro"
        target="_blank"
        rel="noreferrer"
        className="peerlist-badge"
      >
        <img
          src="https://dqy38fnwh4fqs.cloudfront.net/website/project-spotlight/project-week-rank-three-light.svg"
          alt="Peerlist Project Spotlight"
        />
      </a>

      <div className="hero-center">
        <h1 className="editorial-title">
          <span className="line-1">Moments that</span>
          <span className="line-2">feel like <em>magic</em>.</span>
        </h1>

        <p className="editorial-subtitle">
          Vintage photography in your browser, instantly.
        </p>

        <div className="hero-cta">
          <Link to="/app" className="hero-cta-button">
            Launch App
          </Link>
        </div>

        <p className="browse-link" onClick={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })}>
          or explore the gallery
        </p>
      </div>

      <div className="scroll-indicator" onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
        </svg>
      </div>

      {/* Floating Elements */}
      <div className="floating-elements">
        <div className="float-item item-1" style={{ transform: `translateY(${offsetY * -0.1}px)` }}>
          <CameraDoodleOne className="doodle-svg" />
        </div>
        <div className="float-item item-2" style={{ transform: `translateY(${offsetY * -0.2}px)` }}>
          <FilmRollDoodle className="doodle-svg" />
        </div>
        <div className="float-item item-3" style={{ transform: `translateY(${offsetY * -0.15}px)` }}>
          <CameraDoodleTwo className="doodle-svg" />
        </div>
        <div className="float-item item-4" style={{ transform: `translateY(${offsetY * -0.05}px)` }}>
          <PhotoStackDoodle className="doodle-svg" />
        </div>
        <div className="float-item item-5" style={{ transform: `translateY(${offsetY * -0.12}px)` }}>
          <FlashDoodle className="doodle-svg" />
        </div>
        <div className="float-item item-6" style={{ transform: `translateY(${offsetY * -0.18}px)` }}>
          <LensFilterDoodle className="doodle-svg" />
        </div>
        <div className="float-item item-7" style={{ transform: `translateY(${offsetY * -0.08}px)` }}>
          <InstantPhotoDoodle className="doodle-svg" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
