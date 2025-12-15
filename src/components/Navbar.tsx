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

    const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (window.innerWidth <= 768) {
            e.preventDefault();
            toggleMenu();
        } else {
            closeMenu();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Helper to determine if we should scroll or navigate
    const handleScrollLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        if (location.pathname === '/' || location.pathname === '/app') {
            if (location.pathname === '/') {
                e.preventDefault();
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                    closeMenu();
                }
            }
        }
    };

    return (
        <nav className="navbar">
            <div className={`nav-pill ${isMenuOpen ? 'open' : ''}`}>
                <div className="nav-header">
                    <Link to="/" className="logo-link" onClick={handleLogoClick}>
                        <img src="/poloro-logo.png" alt="Poloro Logo" className="logo-img" />
                    </Link>
                    {/* Hamburger removed as logo acts as toggle */}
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
