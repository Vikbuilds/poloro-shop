/* eslint-disable */
import React, { useEffect, useRef, useState } from 'react';
import './CameraShowcase.css';

const CameraShowcase: React.FC = () => {
    const stripRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect(); // Animate once
                }
            },
            { threshold: 0.3 }
        );

        if (stripRef.current) {
            observer.observe(stripRef.current);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <section className="camera-showcase">
            <div className="camera-graphic-container">
                <img src="/camera-icon.png" alt="Polaroid Camera" className="camera-icon" />
                <div
                    className={`film-strip-vertical ${isVisible ? 'animate' : ''}`}
                    ref={stripRef}
                >
                    {[
                        { label: 'Capture', img: '/feature-1.jpg' },
                        { label: 'Filter', img: '/feature-2.jpg' },
                        { label: 'Keep', img: '/feature-3.jpg' }
                    ].map((item, index) => (
                        <div className="film-frame" key={index}>
                            <div className="frame-content" style={{ backgroundImage: `url(${item.img})` }}>
                                <span className="frame-text">{item.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default CameraShowcase;
