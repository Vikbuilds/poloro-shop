/* eslint-disable */
import React from 'react';
import './Gallery.css';



const Gallery: React.FC = () => {
    return (
        <section className="gallery-section">
            <div className="container">
                <h2 className="gallery-title">
                    Curated by User.<br />
                    <em>Developed by Poloro.</em>
                </h2>

                <div className="scattered-grid">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className={`polaroid-card rotate-${i}`}>
                            <div className="polaroid-inner">
                                <div className="photo-placeholder">
                                    <span className="placeholder-icon">+</span>
                                </div>
                                <span className="watermark">shotby poloro</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Gallery;
