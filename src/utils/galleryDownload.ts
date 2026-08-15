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

// Load and cache the Caveat font for canvas rendering
let caveatFontLoaded = false;
async function loadCaveatFont(): Promise<void> {
  if (caveatFontLoaded) return;
  
  try {
    const font = new FontFace('Caveat', 'url(https://fonts.gstatic.com/s/caveat/v18/WnznHAc5bAfYB2QRah7pcpNvOx-pjfJ9SIKjYBxPigs.woff2)');
    await font.load();
    document.fonts.add(font);
    caveatFontLoaded = true;
  } catch (e) {
    console.warn('Failed to load Caveat font for collage:', e);
  }
}

import poloroLogo from '@/assets/poloro-logo.png';

// Load logo image
async function loadLogoImage(): Promise<HTMLImageElement | null> {
  try {
    const img = await loadImage(poloroLogo);
    return img;
  } catch {
    return null;
  }
}

export async function downloadGalleryAsCollage(
  photos: Photo[],
  containerRef: HTMLElement
): Promise<void> {
  // Load the Caveat font first
  await loadCaveatFont();
  
  // Create a canvas that replicates the gallery grid view
  const columns = window.innerWidth >= 1024 ? 4 : window.innerWidth >= 640 ? 3 : 2;
  const gap = 16;
  const polaroidPadding = 8;
  const polaroidBottom = 40;
  const photoWidth = 200;
  const photoHeight = 150; // 4:3 aspect ratio
  const polaroidWidth = photoWidth + polaroidPadding * 2;
  const polaroidHeight = photoHeight + polaroidPadding + polaroidBottom;
  
  const rows = Math.ceil(photos.length / columns);
  const headerHeight = 70;
  const canvasWidth = columns * polaroidWidth + (columns - 1) * gap + 60;
  const canvasHeight = rows * polaroidHeight + (rows - 1) * gap + headerHeight + 40;
  
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return;
  
  // Background - warm cream color matching the gallery (--background: 30 10% 98%)
  ctx.fillStyle = '#FAF9F7';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  
  // Header with logo
  const logo = await loadLogoImage();
  const headerY = 40;
  
  // "Shot on" text
  ctx.font = '18px Caveat, cursive';
  ctx.fillStyle = '#1a1a1a';
  ctx.textAlign = 'center';
  
  if (logo) {
    const logoHeight = 28;
    const logoWidth = (logo.width / logo.height) * logoHeight;
    const textWidth = ctx.measureText('Shot on ').width;
    const totalWidth = textWidth + logoWidth;
    const startX = (canvasWidth - totalWidth) / 2;
    
    ctx.textAlign = 'left';
    ctx.fillText('Shot on', startX, headerY);
    ctx.drawImage(logo, startX + textWidth, headerY - logoHeight + 6, logoWidth, logoHeight);
  } else {
    ctx.fillText('Shot on poloro', canvasWidth / 2, headerY);
  }
  
  // Draw each polaroid
  for (let i = 0; i < photos.length; i++) {
    const photo = photos[i];
    const col = i % columns;
    const row = Math.floor(i / columns);
    const x = 30 + col * (polaroidWidth + gap);
    const y = headerHeight + row * (polaroidHeight + gap);
    
    // Slight rotation for each polaroid (matching gallery view)
    const rotation = ((i % 5) - 2) * 0.8 * (Math.PI / 180);
    
    ctx.save();
    ctx.translate(x + polaroidWidth / 2, y + polaroidHeight / 2);
    ctx.rotate(rotation);
    ctx.translate(-(polaroidWidth / 2), -(polaroidHeight / 2));
    
    // Polaroid frame shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.12)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    
    // Polaroid frame - warm white (--polaroid-white: 40 30% 98%)
    ctx.fillStyle = '#FDFCFA';
    ctx.fillRect(0, 0, polaroidWidth, polaroidHeight);
    
    // Reset shadow for photo
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    
    // Draw photo with clipping
    ctx.save();
    ctx.beginPath();
    ctx.rect(polaroidPadding, polaroidPadding, photoWidth, photoHeight);
    ctx.clip();
    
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
    
    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    ctx.restore();
    
    // Caption (if exists)
    if (photo.caption) {
      ctx.font = '13px Caveat, cursive';
      ctx.fillStyle = 'rgba(26, 26, 26, 0.7)';
      ctx.textAlign = 'left';
      ctx.fillText(photo.caption.substring(0, 25), polaroidPadding + 4, polaroidHeight - 18);
    }
    
    // Timestamp
    ctx.font = '12px Caveat, cursive';
    ctx.fillStyle = 'rgba(51, 51, 51, 0.8)';
    ctx.textAlign = 'left';
    ctx.fillText(format(new Date(photo.timestamp), 'MMM dd'), polaroidPadding + 4, polaroidHeight - 6);
    
    // Watermark "Shot on poloro"
    ctx.font = 'italic 10px Caveat, cursive';
    ctx.fillStyle = 'rgba(51, 51, 51, 0.5)';
    ctx.textAlign = 'right';
    ctx.fillText('Shot on poloro', polaroidWidth - polaroidPadding - 4, polaroidHeight - 6);
    
    ctx.restore();
  }
  
  // Download
  const { downloadImageAsJpeg } = await import('@/utils/download');
  await downloadImageAsJpeg(
    canvas.toDataURL('image/jpeg', 0.95),
    `poloro-collage-${format(new Date(), 'yyyy-MM-dd')}.jpg`
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
