/* eslint-disable */
import React from 'react';
import './Footer.css';
import { Instagram, Twitter, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
    return (
        <footer className="footer-minimal">
            <div className="container">
                {/* Big brand statement */}
                <div className="footer-hero">
                    <div className="footer-logo-large">
                        <img src="/poloro-logo.png" alt="Poloro" />
                        <img src="/poloro-text.png" alt="Poloro" className="footer-text-logo" />
                    </div>
                    <p className="footer-statement">
                        Every photo tells a story.<br />
                        Make yours unforgettable.
                    </p>
                </div>

                {/* Rainbow divider */}
                <div className="footer-divider">
                    <span className="divider-segment red"></span>
                    <span className="divider-segment orange"></span>
                    <span className="divider-segment yellow"></span>
                    <span className="divider-segment green"></span>
                    <span className="divider-segment blue"></span>
                </div>

                {/* Simple links row */}
                <div className="footer-links-row">
                    <Link to="/">Home</Link>
                    <span className="dot">•</span>
                    <Link to="/about">About</Link>
                    <span className="dot">•</span>
                    <a href="#how-it-works">How it works</a>
                    <span className="dot">•</span>
                    <a href="#gallery">Gallery</a>
                    <span className="dot">•</span>
                    <Link to="/app">Launch App</Link>
                </div>

                {/* Social buttons */}
                <div className="footer-social">
                    <a href="https://instagram.com/poloro.xyz" target="_blank" rel="noreferrer" className="social-btn" aria-label="Instagram">
                        <Instagram size={20} />
                    </a>
                    {/* Twitter and Email removed or kept? User only asked to add Instagram, but didn't say remove others. I'll ask keep them but update Instagram.
                       Wait, current code has placeholder href="#". I will replace the first one.
                     */}
                    <a href="#" className="social-btn" aria-label="Twitter">
                        <Twitter size={20} />
                    </a>
                    <a href="#" className="social-btn" aria-label="Email">
                        <Mail size={20} />
                    </a>
                </div>

                {/* Watermark */}
                <div className="footer-watermark">
                    builtby <a href="https://bento.me/vikasacharya" target="_blank" rel="noreferrer" className="techy-name">Vikas acharya</a>
                </div>

                {/* Copyright */}
                <div className="footer-copyright">
                    <p>© 2025 Poloro · Crafted with love for photographers</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
