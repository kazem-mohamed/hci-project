const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function prepareImage(file: File, width: number, height: number, quality: number): Promise<string> {
  if (!allowedTypes.has(file.type)) throw new Error('type');
  if (file.size > 5 * 1024 * 1024) throw new Error('size');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('image');
    const sourceRatio = image.naturalWidth / image.naturalHeight;
    const targetRatio = width / height;
    const sourceWidth = sourceRatio > targetRatio ? image.naturalHeight * targetRatio : image.naturalWidth;
    const sourceHeight = sourceRatio > targetRatio ? image.naturalHeight : image.naturalWidth / targetRatio;
    context.drawImage(image, (image.naturalWidth - sourceWidth) / 2, (image.naturalHeight - sourceHeight) / 2, sourceWidth, sourceHeight, 0, 0, width, height);
    return canvas.toDataURL('image/webp', quality);
  } catch (cause) {
    if (cause instanceof Error && ['type', 'size'].includes(cause.message)) throw cause;
    throw new Error('image');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const prepareAvatar = (file: File) => prepareImage(file, 320, 320, 0.82);
export const prepareCover = (file: File) => prepareImage(file, 1400, 520, 0.8);
