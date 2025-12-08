import JSZip from 'jszip';
import { format } from 'date-fns';
import type { Photo } from '@/hooks/usePhotoStorage';

export async function downloadGalleryAsZip(photos: Photo[]): Promise<void> {
  const zip = new JSZip();
  
  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    const response = await fetch(photo.polaroidUrl);
    const blob = await response.blob();
    const filename = `poloro-${format(new Date(photo.timestamp), 'yyyy-MM-dd-HHmmss')}.jpg`;
    zip.file(filename, blob);
  }
  
  const content = await zip.generateAsync({ type: 'blob' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(content);
  link.download = `poloro-gallery-${format(new Date(), 'yyyy-MM-dd')}.zip`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export async function downloadGalleryAsCollage(
  photos: Photo[],
  containerRef: HTMLElement
): Promise<void> {
  // Create a canvas that replicates the gallery grid view
  const columns = window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 3 : 2;
  const gap = 16;
  const polaroidPadding = 8;
  const polaroidBottom = 32;
  const photoWidth = 200;
  const photoHeight = 150; // 4:3 aspect ratio
  const polaroidWidth = photoWidth + polaroidPadding * 2;
  const polaroidHeight = photoHeight + polaroidPadding + polaroidBottom;
  
  const rows = Math.ceil(photos.length / columns);
  const canvasWidth = columns * polaroidWidth + (columns - 1) * gap + 60;
  const canvasHeight = rows * polaroidHeight + (rows - 1) * gap + 100;
  
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return;
  
  // Background
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  
  // Header
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('poloro gallery', canvasWidth / 2, 35);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#888888';
  ctx.fillText(`${photos.length} memories`, canvasWidth / 2, 55);
  
  // Draw each polaroid
  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    const col = i % columns;
    const row = Math.floor(i / columns);
    const x = 30 + col * (polaroidWidth + gap);
    const y = 70 + row * (polaroidHeight + gap);
    
    // Slight rotation for each polaroid
    const rotation = ((i % 5) - 2) * 0.8 * (Math.PI / 180);
    
    ctx.save();
    ctx.translate(x + polaroidWidth / 2, y + polaroidHeight / 2);
    ctx.rotate(rotation);
    ctx.translate(-(polaroidWidth / 2), -(polaroidHeight / 2));
    
    // Polaroid frame shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 4;
    
    // Polaroid frame
    ctx.fillStyle = '#FEFEFA';
    ctx.fillRect(0, 0, polaroidWidth, polaroidHeight);
    
    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    
    // Draw photo
    const img = await loadImage(photo.dataUrl);
    const imgAspect = img.width / img.height;
    const frameAspect = photoWidth / photoHeight;
    let drawWidth, drawHeight, drawX, drawY;
    
    if (imgAspect > frameAspect) {
      drawHeight = photoHeight;
      drawWidth = photoHeight * imgAspect;
      drawX = polaroidPadding - (drawWidth - photoWidth) / 2;
      drawY = polaroidPadding;
    } else {
      drawWidth = photoWidth;
      drawHeight = photoWidth / imgAspect;
      drawX = polaroidPadding;
      drawY = polaroidPadding - (drawHeight - photoHeight) / 2;
    }
    
    // Clip to photo area
    ctx.beginPath();
    ctx.rect(polaroidPadding, polaroidPadding, photoWidth, photoHeight);
    ctx.clip();
    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    ctx.restore();
    
    // Draw caption and watermark (outside clip)
    ctx.save();
    ctx.translate(x + polaroidWidth / 2, y + polaroidHeight / 2);
    ctx.rotate(rotation);
    ctx.translate(-(polaroidWidth / 2), -(polaroidHeight / 2));
    
    // Caption
    if (photo.caption) {
      ctx.font = '11px Caveat, cursive, system-ui';
      ctx.fillStyle = '#333333';
      ctx.textAlign = 'left';
      ctx.fillText(photo.caption.substring(0, 25), polaroidPadding + 4, polaroidHeight - 16);
    }
    
    // Timestamp
    ctx.font = '9px Caveat, cursive, system-ui';
    ctx.fillStyle = '#666666';
    ctx.textAlign = 'left';
    ctx.fillText(format(new Date(photo.timestamp), 'MMM dd'), polaroidPadding + 4, polaroidHeight - 5);
    
    // Watermark
    ctx.font = 'italic 8px system-ui';
    ctx.fillStyle = '#999999';
    ctx.textAlign = 'right';
    ctx.fillText('Shot on poloro', polaroidWidth - polaroidPadding - 4, polaroidHeight - 5);
    
    ctx.restore();
  }
  
  // Download
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/jpeg', 0.92);
  link.download = `poloro-collage-${format(new Date(), 'yyyy-MM-dd')}.jpg`;
  link.click();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
