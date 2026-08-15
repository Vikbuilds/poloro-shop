export function getDownloadSafeUrl(dataUrl: string): string {
  if (!dataUrl) return '';
  if (dataUrl.startsWith('data:')) {
    return dataUrl.replace(/^data:[a-zA-Z0-9/+-]+/, 'data:application/octet-stream');
  }
  return dataUrl;
}

export function downloadImageAsJpeg(dataUrl: string, filename: string) {
  if (!dataUrl) return;
  const finalFilename = filename.match(/\.je?pg$/i) ? filename : `${filename}.jpg`;

  try {
    if (dataUrl.startsWith('data:')) {
      const arr = dataUrl.split(',');
      if (arr.length >= 2) {
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        
        const blob = new Blob([u8arr], { type: 'application/octet-stream' });
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = finalFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 100);
        return;
      }
    }
  } catch (error) {
    console.warn('Blob conversion failed, using fallback data URL download:', error);
  }

  // Fallback download method
  try {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = finalFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error('Failed to trigger download:', err);
  }
}
