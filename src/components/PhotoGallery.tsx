import { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Download, Archive, Grid } from 'lucide-react';
import type { Photo } from '@/hooks/usePhotoStorage';
import { downloadGalleryAsZip, downloadGalleryAsCollage } from '@/utils/galleryDownload';
import { downloadImageAsJpeg, getDownloadSafeUrl } from '@/utils/download';

interface PhotoGalleryProps {
  photos: Photo[];
  onClose: () => void;
  onDelete: (id: string) => void;
  onClearAll?: () => void;
  onUpdateCaption?: (id: string, caption: string) => void;
}

type GalleryTab = 'polaroids' | 'booth';

export function PhotoGallery({ photos, onClose, onDelete, onClearAll, onUpdateCaption }: PhotoGalleryProps) {
  const [activeTab, setActiveTab] = useState<GalleryTab>('polaroids');
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const galleryRef = useRef<HTMLDivElement>(null);

  const filteredPhotos = photos.filter(photo => {
    if (activeTab === 'booth') {
      return photo.type === 'booth';
    }
    return !photo.type || photo.type === 'polaroid';
  });

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      onDelete(id);
      setConfirmDelete(null);
      if (selectedPhoto?.id === id) {
        setSelectedPhoto(null);
      }
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  const handleClearAll = () => {
    if (confirmClearAll) {
      onClearAll?.();
      setConfirmClearAll(false);
    } else {
      setConfirmClearAll(true);
      setTimeout(() => setConfirmClearAll(false), 3000);
    }
  };

  const handleDownloadZip = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadGalleryAsZip(photos);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadCollage = async () => {
    if (isDownloading || !galleryRef.current) return;
    setIsDownloading(true);
    try {
      await downloadGalleryAsCollage(photos, galleryRef.current);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold text-foreground">Gallery</h2>
          
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-secondary/50 p-0.5 rounded-full w-fit">
            <button
              onClick={() => {
                setActiveTab('polaroids');
                setSelectedPhoto(null);
              }}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                activeTab === 'polaroids' 
                  ? "bg-white text-black shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Polaroids ({photos.filter(p => !p.type || p.type === 'polaroid').length})
            </button>
            <button
              onClick={() => {
                setActiveTab('booth');
                setSelectedPhoto(null);
              }}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                activeTab === 'booth' 
                  ? "bg-[#ff5500] text-white shadow-sm" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Booth ({photos.filter(p => p.type === 'booth').length})
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {photos.length > 0 && (
            <>
              <button
                onClick={handleDownloadCollage}
                disabled={isDownloading}
                className={cn(
                  "px-3 py-2 rounded-full text-sm font-medium",
                  "bg-secondary text-secondary-foreground",
                  "transition-all duration-200",
                  "hover:bg-secondary/80 focus:outline-none focus:ring-2 focus:ring-secondary/50",
                  "flex items-center gap-1.5",
                  isDownloading && "opacity-50 cursor-not-allowed"
                )}
              >
                <Grid className="w-4 h-4" />
                <span className="hidden sm:inline">Collage</span>
              </button>
              <button
                onClick={handleDownloadZip}
                disabled={isDownloading}
                className={cn(
                  "px-3 py-2 rounded-full text-sm font-medium",
                  "bg-secondary text-secondary-foreground",
                  "transition-all duration-200",
                  "hover:bg-secondary/80 focus:outline-none focus:ring-2 focus:ring-secondary/50",
                  "flex items-center gap-1.5",
                  isDownloading && "opacity-50 cursor-not-allowed"
                )}
              >
                <Archive className="w-4 h-4" />
                <span className="hidden sm:inline">ZIP</span>
              </button>
            </>
          )}
          {photos.length > 0 && onClearAll && (
            <button
              onClick={handleClearAll}
              className={cn(
                "px-3 py-2 rounded-full text-sm font-medium",
                "transition-all duration-200",
                "focus:outline-none focus:ring-2",
                confirmClearAll
                  ? "bg-destructive text-destructive-foreground focus:ring-destructive/50"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus:ring-secondary/50"
              )}
            >
              {confirmClearAll ? 'Confirm Clear All' : 'Clear All'}
            </button>
          )}
          <button
            onClick={onClose}
            className={cn(
              "w-10 h-10 rounded-full bg-secondary",
              "flex items-center justify-center",
              "transition-all duration-200",
              "hover:bg-secondary/80 hover:scale-105",
              "focus:outline-none focus:ring-2 focus:ring-accent/30"
            )}
            aria-label="Close gallery"
          >
            <svg className="w-5 h-5 text-secondary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredPhotos.length === 0 && (
        <div className="text-center py-20 bg-secondary/20 rounded-2xl border border-dashed border-secondary-foreground/10">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <svg className="w-8 h-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">No {activeTab} yet</h3>
          <p className="text-muted-foreground mb-6">Capture some memories to see them here!</p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            Back to Camera
          </button>
        </div>
      )}

      {/* Photo Stack — Scattered Polaroids on a Table */}
      {filteredPhotos.length > 0 && (
        <div ref={galleryRef} className="flex flex-wrap justify-center gap-2 px-2">
          {filteredPhotos.map((photo, index) => {
            const isBooth = photo.type === 'booth';
            // Pseudo-random rotation seeded by index for consistency
            const seed = ((index * 7 + 3) % 11) - 5; // range: -5 to +5
            const rotation = seed * 1.5; // -7.5deg to +7.5deg
            const translateY = Math.abs(seed) * 2; // slight vertical scatter
            const zIndex = filteredPhotos.length - index; // newest on top

            return (
              <button
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className={cn(
                  "polaroid-texture p-2 rounded-sm relative group",
                  isBooth ? "pb-6" : "pb-10",
                  "shadow-polaroid",
                  "transition-all duration-300 ease-out",
                  "cursor-pointer",
                  "focus:outline-none focus:ring-2 focus:ring-accent/30",
                  // On hover: lift, straighten, scale, glow
                  "hover:!rotate-0 hover:scale-110 hover:shadow-polaroid-hover hover:-translate-y-3 hover:z-50"
                )}
                style={{
                  transform: `rotate(${rotation}deg) translateY(${translateY}px)`,
                  zIndex,
                  width: isBooth ? '100px' : '140px',
                  margin: '-4px',
                }}
              >
                {/* Thumbnail */}
                <div className={cn("overflow-hidden bg-slate-200", isBooth ? "aspect-[2/5]" : "aspect-[4/3]")}>
                  <img
                    src={photo.polaroidUrl || photo.dataUrl}
                    alt={photo.caption || `Photo ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    style={{
                      filter: isBooth ? 'none' : 'sepia(0.08) saturate(1.1)',
                      objectPosition: isBooth ? 'top' : 'center',
                    }}
                  />
                </div>
                {/* Caption */}
                {photo.caption && (
                  <p className="absolute bottom-6 left-2 right-2 font-handwritten text-[10px] text-foreground/70 truncate">
                    {photo.caption}
                  </p>
                )}
                {/* Timestamp & Watermark */}
                <div className="absolute bottom-1.5 left-2 right-2 flex justify-between items-center">
                  <p className="font-handwritten text-[9px] text-timestamp">
                    {format(new Date(photo.timestamp), "MMM dd")}
                  </p>
                  <p className="font-handwritten text-[7px] text-timestamp/60 italic">
                    {isBooth ? 'Booth' : 'Shot on poloro'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Full Preview Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 bg-foreground/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            key={`${selectedPhoto.id}-${selectedPhoto.type}`}
            className="animate-fade-in-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Large Polaroid / Booth Strip preview */}
            {selectedPhoto.type === 'booth' ? (
              // Booth strip — show the full vertical strip view
              <div
                className="polaroid-texture p-4 rounded-sm relative shadow-polaroid-hover"
                style={{ transform: 'rotate(-1deg)', width: '240px' }}
              >
                <div className="overflow-hidden bg-slate-200 w-full">
                  <img
                    src={selectedPhoto.polaroidUrl || selectedPhoto.dataUrl}
                    alt="Booth strip"
                    className="w-full h-auto object-contain"
                  />
                </div>
              </div>
            ) : (
              // Single polaroid
              <div
                className={cn(
                  "polaroid-texture p-4 pb-16 rounded-sm relative",
                  "w-[300px] sm:w-[360px] md:w-[400px]",
                  "shadow-polaroid-hover"
                )}
                style={{ transform: 'rotate(-1deg)' }}
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                  <img
                    src={selectedPhoto.dataUrl}
                    alt={selectedPhoto.caption || "Selected photo"}
                    className="w-full h-full object-cover"
                    style={{ filter: 'sepia(0.08) saturate(1.1)' }}
                  />
                </div>
                {/* Caption */}
                {selectedPhoto.caption && (
                  <p className="absolute bottom-9 left-4 right-4 font-handwritten text-sm text-foreground/80">
                    {selectedPhoto.caption}
                  </p>
                )}
                {/* Timestamp & Watermark */}
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
                  <p className="font-handwritten text-sm text-timestamp">
                    {format(new Date(selectedPhoto.timestamp), "MMM dd, yyyy • hh:mm a")}
                  </p>
                  <p className="font-handwritten text-[10px] text-timestamp/60 italic">Shot on poloro</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-center gap-3 mt-5">
              <button
                onClick={() => handleDelete(selectedPhoto.id)}
                className={cn(
                  "px-5 py-2.5 rounded-full",
                  "font-medium text-sm",
                  "transition-all duration-200",
                  "focus:outline-none focus:ring-2",
                  confirmDelete === selectedPhoto.id
                    ? "bg-destructive text-destructive-foreground focus:ring-destructive/50"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus:ring-secondary/50",
                  "flex items-center gap-2"
                )}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                {confirmDelete === selectedPhoto.id ? 'Confirm Delete' : 'Delete'}
              </button>
              
              <button
                onClick={() => downloadImageAsJpeg(getDownloadSafeUrl(selectedPhoto.polaroidUrl || selectedPhoto.dataUrl), `polaroid-${selectedPhoto.id}.jpg`)}
                className={cn(
                  "px-5 py-2.5 rounded-full flex items-center justify-center gap-2",
                  "bg-primary text-primary-foreground",
                  "font-medium text-sm",
                  "transition-all duration-200",
                  "hover:bg-primary/90",
                  "focus:outline-none focus:ring-2 focus:ring-primary/50"
                )}
              >
                Download
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
