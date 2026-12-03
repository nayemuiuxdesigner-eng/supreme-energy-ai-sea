import { useEffect, useState } from 'react';
import { dataUrlBytes } from '../lib/brands';

/** Natural pixel size and byte size of an image (bytes come from the data URL, or one fetch of the file) */
export function useImageInfo(src: string | null | undefined) {
  const [info, setInfo] = useState<{ width: number; height: number; bytes: number } | null>(null);
  useEffect(() => {
    if (!src) return;
    let live = true;
    const img = new Image();
    img.onload = async () => {
      let bytes = src.startsWith('data:') ? dataUrlBytes(src) : 0;
      if (!bytes) {
        try {
          bytes = (await (await fetch(src)).blob()).size;
        } catch {
          bytes = 0;
        }
      }
      if (live) setInfo({ width: img.naturalWidth, height: img.naturalHeight, bytes });
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);
  return src ? info : null;
}
