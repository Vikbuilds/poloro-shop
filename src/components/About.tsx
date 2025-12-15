import React from 'react';
import './About.css';

import Navbar from './Navbar';

const About: React.FC = () => {
    return (
        <section id="about" className="about-section">
            <Navbar />
            <div className="about-container">
                <h2 className="about-title">About Poloro</h2>
                <p className="about-text">
                    Poloro is a passion project born from the love of vintage photography and the nostalgia of instant prints.
                    We believe every digital moment deserves the warmth and charm of a classic polaroid.
                </p>
                <p className="about-text">
                    Our mission is to bring the magic of instant photography to your browser — no film, no waiting,
                    just beautiful, shareable memories in seconds.
                </p>
                <div className="about-features">
                    <div className="about-feature">
                        <span className="feature-icon">📸</span>
                        <h3>Capture</h3>
                        <p>Take photos directly in your browser</p>
                    </div>
                    <div className="about-feature">
                        <span className="feature-icon">🎨</span>
                        <h3>Filter</h3>
                        <p>Apply vintage filters instantly</p>
                    </div>
                    <div className="about-feature">
                        <span className="feature-icon">💾</span>
                        <h3>Keep</h3>
                        <p>Download and share your creations</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;
