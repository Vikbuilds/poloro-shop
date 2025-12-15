/* eslint-disable */
import React, { useEffect, useRef, useState } from 'react';
import './QuoteSection.css';

const QuoteSection: React.FC = () => {
    const textRef = useRef<HTMLParagraphElement>(null);
    const headlineRef = useRef<HTMLHeadingElement>(null);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [headlineVisible, setHeadlineVisible] = useState(false);

    useEffect(() => {
        const headlineObserver = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setHeadlineVisible(true);
                    headlineObserver.disconnect();
                }
            },
            { threshold: 0.3 }
        );

        if (headlineRef.current) {
            headlineObserver.observe(headlineRef.current);
        }

        return () => headlineObserver.disconnect();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (!textRef.current) return;
            const rect = textRef.current.getBoundingClientRect();
            const windowHeight = window.innerHeight;

            // Calculate progress: 0 when entering bottom, 1 when leaving top (or fully visible)
            // Adjust start/end points for better feel
            const start = windowHeight * 0.8;
            const end = windowHeight * 0.2;

            let progress = (start - rect.top) / (start - end);
            progress = Math.max(0, Math.min(1, progress));

            setScrollProgress(progress);
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Initial check
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const quote = "with poloro, every digital shot can become an instant vintage print — in rich color or classic black and white.";
    const words = quote.split(' ');

    return (
        <section className="quote-section">
            <div className="quote-container">
                <h2 className={`quote-headline ${headlineVisible ? 'fade-in' : ''}`} ref={headlineRef}>
                    Poloro<br />introduces<br />instant nostalgia.
                    <div className={`rainbow-bar ${headlineVisible ? 'fade-in' : ''}`}></div>
                </h2>

                <div className="quote-body">
                    <div className="film-strip-decoration"></div>

                    <p className="scrolling-text" ref={textRef}>
                        {words.map((word, index) => {
                            // Calculate opacity for each word based on overall progress
                            const wordProgress = (index + 1) / words.length;
                            const isRevealed = scrollProgress > wordProgress - 0.1; // Offset slightly

                            return (
                                <span
                                    key={index}
                                    className={`word ${isRevealed ? 'revealed' : ''}`}
                                    style={{ transitionDelay: `${index * 20}ms` }}
                                >
                                    {word}
                                </span>
                            );
                        })}
                    </p>
                </div>
            </div>
        </section>
    );
};

export default QuoteSection;
