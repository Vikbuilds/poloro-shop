import React from 'react';

export const CameraDoodleOne: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        viewBox="0 0 200 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {/* Body */}
        <rect x="10" y="40" width="180" height="100" rx="10" />
        {/* Top part */}
        <path d="M50 40 L60 20 H140 L150 40" />
        <rect x="20" y="45" width="20" height="10" />
        <circle cx="170" cy="50" r="5" />

        {/* Lens */}
        <circle cx="100" cy="90" r="35" />
        <circle cx="100" cy="90" r="25" />
        <circle cx="105" cy="85" r="10" fill="currentColor" fillOpacity="0.1" stroke="none" />

        {/* Details */}
        <path d="M145 20 V10 H165 V20" /> {/* Button */}
        <path d="M30 20 H40" />
        <path d="M100 100 L110 110" /> {/* Glare hint */}
    </svg>
);

export const CameraDoodleTwo: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        viewBox="0 0 200 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {/* Vintage SLR shape - boxy */}
        <path d="M40 60 H160 V140 H40 Z" />
        <path d="M70 60 L90 30 H110 L130 60" /> {/* Prism housing */}

        {/* Lens */}
        <circle cx="100" cy="95" r="30" />
        <circle cx="100" cy="95" r="20" />
        <path d="M85 95 H90" />
        <path d="M110 95 H115" />

        {/* Buttons/Dials */}
        <rect x="50" y="45" width="15" height="15" />
        <rect x="135" y="45" width="20" height="15" />
        <path d="M145 45 V40" />

        {/* Grip texture */}
        <path d="M45 70 V130" strokeOpacity="0.5" />
        <path d="M50 70 V130" strokeOpacity="0.5" />

        {/* Sparkles/Motion */}
        <path d="M170 40 L180 30" strokeWidth="2" />
        <path d="M180 50 L190 45" strokeWidth="2" />
    </svg>
);

export const FilmRollDoodle: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        viewBox="0 0 100 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {/* Canister Body */}
        <ellipse cx="50" cy="30" rx="30" ry="10" />
        <path d="M20 30 V120" />
        <path d="M80 30 V120" />
        <ellipse cx="50" cy="120" rx="30" ry="10" />

        {/* Spool top */}
        <rect x="40" y="10" width="20" height="20" />

        {/* Film Strip coming out */}
        <path d="M20 50 C 10 50, 0 60, 10 80 C 15 90, 10 100, 5 110" />

        {/* Label lines */}
        <path d="M30 50 H70" />
        <path d="M30 70 H70" />
        <path d="M30 90 H70" />
        <path d="M40 100 H60" />
    </svg>
);

export const PhotoStackDoodle: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        viewBox="0 0 150 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {/* Bottom photo */}
        <rect x="30" y="30" width="80" height="90" transform="rotate(-10 70 75)" fill="white" fillOpacity="0.5" />
        <rect x="30" y="30" width="80" height="90" transform="rotate(-10 70 75)" />

        {/* Top photo */}
        <rect x="40" y="20" width="80" height="90" transform="rotate(5 80 65)" fill="white" fillOpacity="0.8" />
        <rect x="40" y="20" width="80" height="90" transform="rotate(5 80 65)" />

        {/* Inner detail (the image content area) */}
        <rect x="50" y="30" width="60" height="60" transform="rotate(5 80 65)" />

        {/* Paper clip or pin (optional, simple circle for pin) */}
        <circle cx="80" cy="15" r="3" fill="currentColor" />
    </svg>
);

export const FlashDoodle: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        viewBox="0 0 100 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {/* Handle/Base */}
        <rect x="40" y="80" width="20" height="40" rx="5" />
        <path d="M50 80 V50" />

        {/* Flash Bowl */}
        <path d="M20 50 Q 50 10, 80 50" /> {/* Top arc */}
        <path d="M20 50 Q 50 90, 80 50" /> {/* Bottom arc - simplified */}

        {/* The Bulb */}
        <circle cx="50" cy="50" r="10" />

        {/* Sparkles */}
        <path d="M50 20 V10" />
        <path d="M20 30 L10 20" />
        <path d="M80 30 L90 20" />
    </svg>
);

export const LensFilterDoodle: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {/* Outer ring */}
        <circle cx="50" cy="50" r="40" />
        <circle cx="50" cy="50" r="35" />

        {/* Knurling hints */}
        <path d="M50 10 V15" />
        <path d="M50 90 V85" />
        <path d="M90 50 H85" />
        <path d="M10 50 H15" />

        {/* Glare on glass */}
        <path d="M30 30 L40 40" />
        <path d="M60 60 L70 70" />
    </svg>
);

export const InstantPhotoDoodle: React.FC<{ className?: string }> = ({ className }) => (
    <svg
        viewBox="0 0 120 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {/* Frame */}
        <rect x="20" y="20" width="80" height="100" />
        {/* Picture Area */}
        <rect x="30" y="30" width="60" height="60" />
        {/* Bent corner */}
        <path d="M100 120 L80 120 L100 100" />

        {/* Simple content hint */}
        <circle cx="60" cy="60" r="10" />
        <path d="M40 80 L50 70 L70 80" />
    </svg>
);
