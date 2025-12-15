/* eslint-disable */
import React from 'react';
import './Gallery.css';



const Gallery: React.FC = () => {
    const galleryImages = [
        { src: '/gallery-sample-1.jpg', rotate: 'rotate-1' },
        { src: '/gallery-sample-2.jpg', rotate: 'rotate-2' },
        { src: '/gallery-sample-3.jpg', rotate: 'rotate-3' },
        { src: '/gallery-sample-4.jpg', rotate: 'rotate-4' },
        { src: '/gallery-sample-5.jpg', rotate: 'rotate-5' },
    ];

    return (
        <section className="gallery-section" id="gallery">
            <div className="container">
                <h2 className="gallery-title">
                    Curated by User.<br />
                    <em>Developed by Poloro.</em>
                </h2>

                <div className="scattered-grid">
                    {galleryImages.map((img, index) => (
                        <div key={index} className={`polaroid-card ${img.rotate}`}>
                            <div className="polaroid-inner">
                                <div className="photo-frame" style={{ flex: 1, overflow: 'hidden', backgroundColor: '#eee', border: '1px solid rgba(0,0,0,0.05)' }}>
                                    <img
                                        src={img.src}
                                        alt={`Gallery shot ${index + 1}`}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.1) contrast(1.1)' }}
                                    />
                                </div>
                                <span className="watermark">shot on poloro</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Gallery;
