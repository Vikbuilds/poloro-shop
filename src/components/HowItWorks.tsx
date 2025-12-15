/* eslint-disable */
import React, { useEffect, useRef, useState } from 'react';
import './HowItWorks.css';

const steps = [
    {
        number: "01",
        title: "Capture",
        description: "Tap \"Take photo\" to capture your moment. Switch between front and back cameras to find your best angle."
    },
    {
        number: "02",
        title: "Filter",
        description: "Use \"Select filter\" to instantly apply vintage aesthetics. Choose from Classic, B&W, or 90s vibes."
    },
    {
        number: "03",
        title: "Privacy",
        description: "Your memories are yours alone. All photos are developed and saved locally in your browser, never uploaded."
    }
];

const HowItWorks: React.FC = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <section className={`how-it-works ${isVisible ? 'animate-in' : ''}`} ref={sectionRef}>
            <div className="container">
                <div className="hiw-header">
                    <h2>How it works.</h2>
                    <div className="hiw-line"></div>
                </div>

                <div className="steps-grid">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className="step-card"
                            style={{ animationDelay: `${index * 0.2}s` }}
                        >
                            <span className="step-number">{step.number}</span>
                            <h3 className="step-title">{step.title}</h3>
                            <p className="step-desc">{step.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
