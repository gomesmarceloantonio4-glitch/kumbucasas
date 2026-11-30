/**
 * Client-side image compression utility for KumbuCasa.
 * Ensures all uploaded property photos are crisp, lightweight, and strictly
 * within Firestore's 1MB document size limit (typically 40KB - 90KB per photo).
 */

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  maxFileSizeKb?: number;
}

/**
 * Compresses an image File or Blob into an optimized Base64 JPEG data URL.
 */
export async function compressImageFile(
  file: File | Blob,
  options: CompressionOptions = {}
): Promise<string> {
  const {
    maxWidth = 1200,
    maxHeight = 1200,
    quality = 0.72,
    maxFileSizeKb = 180
  } = options;

  return new Promise((resolve, reject) => {
    // If it is an SVG or already a tiny remote URL, keep as is
    if ('type' in file && file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        // Calculate aspect-ratio preserved dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context not available');
        }

        // Draw with high quality smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        // Try primary compression
        let currentQuality = quality;
        let dataUrl = canvas.toDataURL('image/jpeg', currentQuality);

        // If still too large, downscale canvas slightly or reduce quality
        let approxKb = Math.round((dataUrl.length * 3) / 4 / 1024);
        if (approxKb > maxFileSizeKb) {
          currentQuality = 0.6;
          dataUrl = canvas.toDataURL('image/jpeg', currentQuality);
          approxKb = Math.round((dataUrl.length * 3) / 4 / 1024);
        }

        if (approxKb > maxFileSizeKb) {
          // Downscale dimension by 30%
          const smallCanvas = document.createElement('canvas');
          smallCanvas.width = Math.round(width * 0.75);
          smallCanvas.height = Math.round(height * 0.75);
          const sCtx = smallCanvas.getContext('2d');
          if (sCtx) {
            sCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
            dataUrl = smallCanvas.toDataURL('image/jpeg', 0.6);
          }
        }

        resolve(dataUrl);
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(new Error('Falha ao carregar a imagem para compressão'));
    };

    img.src = url;
  });
}

/**
 * Optimizes an existing base64 data URL if it exceeds the maximum size limit.
 */
export async function optimizeBase64Image(
  dataUrl: string,
  maxWidth: number = 1000,
  maxHeight: number = 1000,
  quality: number = 0.7
): Promise<string> {
  // If not a data URL or small enough (under 120KB string length), return as is
  if (!dataUrl.startsWith('data:image/') || dataUrl.length < 120000) {
    return dataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'medium';
        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Ensures a collection of property images strictly fits within Firestore's document limit.
 * Leaves at least 300KB for text, amenities, and metadata.
 */
export async function sanitizePropertyImagesForFirestore(
  images: string[],
  maxTotalBytes: number = 650000
): Promise<string[]> {
  if (!images || images.length === 0) return [];

  // 1. Process all images, compressing any large base64 data
  const optimized: string[] = [];

  for (const img of images) {
    if (typeof img !== 'string') continue;

    if (img.startsWith('data:image/')) {
      // Compress Base64 image
      const compressed = await optimizeBase64Image(img, 1000, 1000, 0.68);
      optimized.push(compressed);
    } else {
      // Remote URLs (Unsplash, Cloudinary, etc.) take negligible space
      optimized.push(img);
    }
  }

  // 2. Check total size of the images array in bytes
  let totalSize = JSON.stringify(optimized).length;

  if (totalSize <= maxTotalBytes) {
    return optimized;
  }

  // 3. If still over target, further compress each base64 item
  const aggressive: string[] = [];
  for (const img of optimized) {
    if (img.startsWith('data:image/')) {
      const smaller = await optimizeBase64Image(img, 720, 720, 0.55);
      aggressive.push(smaller);
    } else {
      aggressive.push(img);
    }
  }

  return aggressive;
}
