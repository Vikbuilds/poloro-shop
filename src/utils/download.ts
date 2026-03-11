export function getDownloadSafeUrl(dataUrl: string): string {
  if (!dataUrl) return '';
  if (dataUrl.startsWith('data:')) {
    return dataUrl.replace(/^data:[a-zA-Z0-9/+-]+/, 'data:application/octet-stream');
  }
  return dataUrl;
}

export function downloadImageAsJpeg(dataUrl: string, filename: string) {
  try {
    let blob: Blob;

    if (dataUrl.startsWith('data:')) {
      // Synchronously parse Base64 into a Blob to guarantee exact bytes immediately 
      // This prevents the OS from truncating massive string payloads in the <a> href attribute
      const arr = dataUrl.split(',');
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      
      // Use application/octet-stream so OS won't try to rename our explicit .jpg extension
      blob = new Blob([u8arr], { type: 'application/octet-stream' });
    } else {
      console.warn('downloadImageAsJpeg expected a dataUrl.');
      return; 
    }

    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    // Ensure filename ends in standard jpg extension
    const finalFilename = filename.match(/\.je?pg$/i) ? filename : `${filename}.jpg`;
      
    link.href = blobUrl;
    link.download = finalFilename;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Cleanup memory immediately
    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 100);
    
  } catch (error) {
    console.error('Failed to parse and download image securely:', error);
  }
}
