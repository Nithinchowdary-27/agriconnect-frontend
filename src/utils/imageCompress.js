const SUPPORTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_BYTES = 15 * 1024 * 1024;
const SKIP_REENCODE_BYTES = 350 * 1024;

export async function compressImageForScan(
  file,
  { maxSide = 1024, quality = 0.78 } = {}
) {
  if (!file) {
    throw new Error('Please choose a photo to scan.');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Image is too large (max 15 MB). Please take a closer photo.');
  }
  if (SUPPORTED_TYPES.has(file.type) && file.size <= SKIP_REENCODE_BYTES) {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error('Could not read this image format. Please use JPG, PNG, or WebP.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve) =>
      canvas.toBlob((result) => resolve(result), 'image/jpeg', quality)
    );

    if (!blob) {
      if (SUPPORTED_TYPES.has(file.type) && file.size <= 3.5 * 1024 * 1024) {
        return file;
      }
      throw new Error('Could not compress this image. Please try another photo.');
    }

    return new File([blob], 'scan.jpg', { type: 'image/jpeg' });
  } catch (err) {
    if (SUPPORTED_TYPES.has(file.type) && file.size <= 3.5 * 1024 * 1024) {
      return file;
    }
    throw err;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
