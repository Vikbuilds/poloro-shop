/* eslint-disable */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CameraDoodleOne, CameraDoodleTwo, FilmRollDoodle, PhotoStackDoodle, FlashDoodle, LensFilterDoodle, InstantPhotoDoodle } from './Doodles';
import { Menu, X } from 'lucide-react';

const Hero: React.FC = () => {
  const [offsetY, setOffsetY] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setOffsetY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    // Prevent scrolling when menu is open
    document.body.style.overflow = !isMenuOpen ? 'hidden' : 'auto';
  };

  const handleNavClick = (id: string) => {
    setIsMenuOpen(false);
    document.body.style.overflow = 'auto';
    if (id === 'app') return; // Link component handles this

    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  return (
    <section className="hero-editorial">
      <nav className="hero-nav">
        {/* Mobile Menu Button - Visible only on mobile via CSS */}
        <button className="mobile-menu-btn md:hidden" onClick={toggleMenu} aria-label="Toggle menu">
          {isMenuOpen ? <X size={24} color="#1a1a1a" /> : <Menu size={24} color="#1a1a1a" />}
        </button>

        <div className="nav-pill">
          <img
            src="/poloro-logo.png"
            alt="Poloro Logo"
            className="logo-img"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{ cursor: 'pointer' }}
          />
          <span className="nav-links">
            <Link to="/about">About</Link>
            <a href="#how-it-works">How it works</a>
            <a href="#gallery">Gallery</a>
          </span>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`mobile-menu-overlay ${isMenuOpen ? 'open' : ''}`}>
        <Link to="/about" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)}>About</Link>
        <a href="#how-it-works" className="mobile-nav-link" onClick={() => handleNavClick('how-it-works')}>How it Works</a>
        <a href="#gallery" className="mobile-nav-link" onClick={() => handleNavClick('gallery')}>Gallery</a>
        <Link to="/app" className="mobile-nav-link" onClick={() => setIsMenuOpen(false)} style={{ color: 'var(--accent)' }}>Launch App</Link>
      </div>

      {/* Peerlist Badge ... continued */}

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
