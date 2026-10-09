export const MAX_BYTES = 5 * 1024 * 1024; // must match the backend limit

// Phone photos are often 4-10MB. Resize + re-encode to JPEG in the browser so
// uploads are fast and stay under the 5MB server limit. 1800px on the long
// side keeps ID text readable.
export async function prepareImage(file, { maxSide = 1800, quality = 0.85 } = {}) {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG or WEBP).');
  }

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob) {
      const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
      const compressed = new File([blob], name, { type: 'image/jpeg' });
      if (compressed.size <= MAX_BYTES) return compressed;
    }
  } catch {
    // Browser could not decode it (e.g. HEIC in Chrome). Fall through and
    // send the original if it is small enough.
  }

  if (file.size > MAX_BYTES) {
    throw new Error('This image is larger than 5MB. Please use a smaller photo.');
  }
  return file;
}