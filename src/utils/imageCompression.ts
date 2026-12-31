/**
 * Client-side HTML5 Canvas image compression for Rs. 0 Spark Plan & 1-bar campus connections.
 * Resizes images to maxWidth 800px and JPEG quality 0.65 (target ~40-100 KB).
 */

export interface CompressedImageResult {
  dataUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

export function compressImageFile(
  file: File,
  maxWidth = 800,
  quality = 0.65
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }

        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        let currentQuality = quality;
        let dataUrl = canvas.toDataURL('image/jpeg', currentQuality);

        // If still over ~115 KB base64 length, gently step down quality to keep Firestore doc light
        while (dataUrl.length > 155000 && currentQuality > 0.35) {
          currentQuality -= 0.08;
          dataUrl = canvas.toDataURL('image/jpeg', currentQuality);
        }

        const compressedBytes = Math.round((dataUrl.length * 3) / 4);
        resolve({
          dataUrl,
          originalBytes: file.size,
          compressedBytes,
          width: targetWidth,
          height: targetHeight
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function formatBytesKB(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
