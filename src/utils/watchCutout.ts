// Flood-fill studio background removal for hero watch image so only the watch floats cleanly with zero box border.
export function createTransparentWatchCutout(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(src);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const visited = new Uint8Array(w * h);
        const stack = new Int32Array(w * h);
        let sp = 0;

        const isBg = (idx: number): boolean => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          // Studio backdrop is near-black (< 22) and neutral
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          return maxC <= 24 && maxC - minC <= 10;
        };

        const pushIfBg = (x: number, y: number) => {
          const idx = y * w + x;
          if (!visited[idx] && isBg(idx)) {
            visited[idx] = 1;
            stack[sp++] = idx;
          }
        };

        // Seed flood fill from all 4 outer edges
        for (let x = 0; x < w; x++) {
          pushIfBg(x, 0);
          pushIfBg(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          pushIfBg(0, y);
          pushIfBg(w - 1, y);
        }

        while (sp > 0) {
          const idx = stack[--sp];
          data[idx * 4 + 3] = 0;

          const x = idx % w;
          const y = (idx - x) / w;

          if (x > 0) pushIfBg(x - 1, y);
          if (x < w - 1) pushIfBg(x + 1, y);
          if (y > 0) pushIfBg(x, y - 1);
          if (y < h - 1) pushIfBg(x, y + 1);
        }

        // Feather 1-2px edge boundary pixels and fade bottom reflection smoothly
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;

            let bgNeighbors = 0;
            if (x > 0 && visited[idx - 1]) bgNeighbors++;
            if (x < w - 1 && visited[idx + 1]) bgNeighbors++;
            if (y > 0 && visited[idx - w]) bgNeighbors++;
            if (y < h - 1 && visited[idx + w]) bgNeighbors++;

            const p = idx * 4;
            if (bgNeighbors > 0) {
              const lum = Math.max(data[p], data[p + 1], data[p + 2]);
              if (lum < 34) {
                data[p + 3] = Math.round(data[p + 3] * (lum / 42));
              }
            }

            // Softly fade out the lower reflection area near the bottom of the frame
            if (y > h * 0.85) {
              const fade = Math.max(0, 1 - (y - h * 0.85) / (h * 0.1));
              data[p + 3] = Math.round(data[p + 3] * fade);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}
