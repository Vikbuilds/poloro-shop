import React from 'react';
import { Camera, Zap, Shield, Sparkles } from 'lucide-react';
import './Features.css';

const features = [
    {
        icon: <Camera size={32} />,
        title: "Instant Filters",
        description: "Apply authentic vintage looks with a single click. From 70s warm to 90s cool."
    },
    {
        icon: <Zap size={32} />,
        title: "Lightning Fast",
        description: "Zero upload times. Everything happens instantly in your browser."
    },
    {
        icon: <Shield size={32} />,
        title: "Privacy First",
        description: "Your photos never leave your device. Processing is 100% local and secure."
    },
    {
        icon: <Sparkles size={32} />,
        title: "Premium Quality",
        description: "High-resolution output perfect for sharing or physical printing."
    }
];

const Features: React.FC = () => {
    return (
        <section className="features-section">
            <h2 className="section-title">Why Poloro?</h2>
            <div className="features-grid">
                {features.map((feature, index) => (
                    <div key={index} className="feature-card">
                        <div className="feature-icon">{feature.icon}</div>
                        <h3 className="feature-title">{feature.title}</h3>
                        <p className="feature-description">{feature.description}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Features;
