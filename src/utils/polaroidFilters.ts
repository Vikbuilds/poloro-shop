export type FilterType = 'none' | 'vintage' | 'faded' | 'highcontrast' | 'bw';

export interface FilterOption {
  id: FilterType;
  name: string;
  description: string;
}

export const FILTER_OPTIONS: FilterOption[] = [
  { id: 'none', name: 'Classic', description: 'Natural Polaroid warmth' },
  { id: 'vintage', name: 'Vintage', description: 'Aged film look' },
  { id: 'faded', name: 'Faded', description: 'Sun-bleached memories' },
  { id: 'highcontrast', name: 'High Contrast', description: 'Bold and dramatic' },
  { id: 'bw', name: 'B&W', description: 'Classic black and white' },
];

export const applyPolaroidFilter = (
  imageData: ImageData,
  filterType: FilterType,
  flashEnabled: boolean
): void => {
  const data = imageData.data;

  switch (filterType) {
    case 'none':
      applyClassicFilter(data, flashEnabled);
      break;
    case 'vintage':
      applyVintageFilter(data, flashEnabled);
      break;
    case 'faded':
      applyFadedFilter(data, flashEnabled);
      break;
    case 'highcontrast':
      applyHighContrastFilter(data, flashEnabled);
      break;
    case 'bw':
      applyBWFilter(data, flashEnabled);
      break;
  }
};

// Classic Polaroid - warm tones, slight sepia
const applyClassicFilter = (data: Uint8ClampedArray, flashEnabled: boolean) => {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, data[i] * 1.05); // Red boost
    data[i + 1] = Math.min(255, data[i + 1] * 1.02); // Slight green boost
    data[i + 2] = Math.max(0, data[i + 2] * 0.95); // Blue reduction
    
    if (flashEnabled) {
      data[i] = Math.min(255, data[i] * 1.15);
      data[i + 1] = Math.min(255, data[i + 1] * 1.15);
      data[i + 2] = Math.min(255, data[i + 2] * 1.15);
    }
  }
};

// Vintage - heavy sepia, reduced saturation, slight vignette effect
const applyVintageFilter = (data: Uint8ClampedArray, flashEnabled: boolean) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Sepia tone
    data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189));
    data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168));
    data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131));
    
    // Add grain/noise
    const noise = (Math.random() - 0.5) * 20;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
    
    if (flashEnabled) {
      data[i] = Math.min(255, data[i] * 1.1);
      data[i + 1] = Math.min(255, data[i + 1] * 1.1);
      data[i + 2] = Math.min(255, data[i + 2] * 1.1);
    }
  }
};

// Faded - desaturated, washed out, dreamy
const applyFadedFilter = (data: Uint8ClampedArray, flashEnabled: boolean) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Calculate grayscale
    const gray = r * 0.299 + g * 0.587 + b * 0.114;
    
    // Desaturate heavily but keep some color
    data[i] = r * 0.4 + gray * 0.6;
    data[i + 1] = g * 0.4 + gray * 0.6;
    data[i + 2] = b * 0.4 + gray * 0.6;
    
    // Brighten and fade
    data[i] = Math.min(255, data[i] * 1.25 + 30);
    data[i + 1] = Math.min(255, data[i + 1] * 1.25 + 30);
    data[i + 2] = Math.min(255, data[i + 2] * 1.25 + 30);
    
    if (flashEnabled) {
      data[i] = Math.min(255, data[i] * 1.2);
      data[i + 1] = Math.min(255, data[i + 1] * 1.2);
      data[i + 2] = Math.min(255, data[i + 2] * 1.2);
    }
  }
};

// High Contrast - punchy blacks and whites, saturated colors
const applyHighContrastFilter = (data: Uint8ClampedArray, flashEnabled: boolean) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Increase contrast using S-curve
    const applyContrast = (value: number) => {
      const normalized = value / 255;
      const contrasted = normalized < 0.5
        ? 2 * normalized * normalized
        : 1 - 2 * (1 - normalized) * (1 - normalized);
      return contrasted * 255;
    };
    
    data[i] = applyContrast(r);
    data[i + 1] = applyContrast(g);
    data[i + 2] = applyContrast(b);
    
    // Boost saturation
    const gray = (r + g + b) / 3;
    data[i] = Math.min(255, gray + (data[i] - gray) * 1.4);
    data[i + 1] = Math.min(255, gray + (data[i + 1] - gray) * 1.4);
    data[i + 2] = Math.min(255, gray + (data[i + 2] - gray) * 1.4);
    
    if (flashEnabled) {
      data[i] = Math.min(255, data[i] * 1.1);
      data[i + 1] = Math.min(255, data[i + 1] * 1.1);
      data[i + 2] = Math.min(255, data[i + 2] * 1.1);
    }
  }
};

// Black & White - full desaturation with slight contrast boost
const applyBWFilter = (data: Uint8ClampedArray, flashEnabled: boolean) => {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Luminance-weighted grayscale
    const gray = r * 0.299 + g * 0.587 + b * 0.114;
    
    // Slight contrast S-curve
    const normalized = gray / 255;
    const contrasted = normalized < 0.5
      ? 2 * normalized * normalized
      : 1 - 2 * (1 - normalized) * (1 - normalized);
    const final = contrasted * 255;
    
    data[i] = final;
    data[i + 1] = final;
    data[i + 2] = final;
    
    if (flashEnabled) {
      data[i] = Math.min(255, data[i] * 1.1);
      data[i + 1] = Math.min(255, data[i + 1] * 1.1);
      data[i + 2] = Math.min(255, data[i + 2] * 1.1);
    }
  }
};
