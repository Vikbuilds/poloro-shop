import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar: React.FC = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    // Helper to determine if we should scroll or navigate
    const handleScrollLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        if (location.pathname === '/' || location.pathname === '/app') {
            // If on home page, prevent default navigation and scroll
            // Note: /app check added just in case, though usually /app is separate.
            // Actually, if we are on '/', we can scroll.
            if (location.pathname === '/') {
                e.preventDefault();
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                    closeMenu();
                }
            }
            // If on /about, normal navigation to /#id works automatically so simple <a> is fine if href="/#id"
        }
    };

    return (
        <nav className="navbar">
            <div className={`nav-pill ${isMenuOpen ? 'open' : ''}`}>
                <div className="nav-header">
                    <Link to="/" className="logo-link" onClick={closeMenu}>
                        <img src="/poloro-logo.png" alt="Poloro Logo" className="logo-img" />
                    </Link>

                    <button className="hamburger-btn" onClick={toggleMenu} aria-label="Toggle menu">
                        <span className="bar"></span>
                        <span className="bar"></span>
                        <span className="bar"></span>
                    </button>
                </div>

                <div className={`nav-links-container ${isMenuOpen ? 'show' : ''}`}>
                    <Link to="/about" className="nav-link" onClick={closeMenu}>About</Link>
                    {/* Use absolute paths with hash for cross-page navigation */}
                    <a href="/#how-it-works" className="nav-link" onClick={(e) => handleScrollLink(e, 'how-it-works')}>How it works</a>
                    <a href="/#gallery" className="nav-link" onClick={(e) => handleScrollLink(e, 'gallery')}>Gallery</a>
                </div>
            </div>
            {/* Overlay for mobile menu */}
            {isMenuOpen && <div className="nav-overlay" onClick={closeMenu}></div>}
        </nav>
    );
};

export default Navbar;
