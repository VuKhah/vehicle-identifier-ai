
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove "data:mime/type;base64," prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const clipboardToFile = async (): Promise<File | null> => {
  try {
    const clipboardItems = await navigator.clipboard.read();

    for (const clipboardItem of clipboardItems) {
      // Tìm kiếm ảnh trong clipboard
      for (const type of clipboardItem.types) {
        if (type.startsWith('image/')) {
          const blob = await clipboardItem.getType(type);
          const file = new File([blob], 'clipboard-image.png', { type });
          return file;
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error reading from clipboard:', error);
    return null;
  }
};

export const createFileFromBlob = (blob: Blob, filename: string = 'image.png'): File => {
  return new File([blob], filename, { type: blob.type });
};

export const canvasToBlob = (canvas: HTMLCanvasElement, type: string = 'image/png', quality?: number): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to convert canvas to blob'));
          return;
        }
        resolve(blob);
      }, type, quality);
    } catch (err) {
      reject(err);
    }
  });
};

export const objectUrlToBase64 = async (url: string): Promise<string> => {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const objectUrlToBlob = async (url: string): Promise<Blob> => {
  const res = await fetch(url);
  return res.blob();
};

// Removed Excel export helpers
