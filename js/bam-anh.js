/* MODULE 1: SO SÁNH TRỰC TIẾP ẢNH MẪU (MÀU SẮC RGB + HÌNH DÁNG LÕI ICON) (js/bam-anh.js) */

const _iconPixelCache = new Map();

// Trích xuất lưới 16x16 điểm ảnh màu (R, G, B) vùng lõi icon (bỏ viền & bỏ góc số x999)
function extractCorePixelSignature(imgDataUrl) {
  return new Promise((resolve) => {
    if (!imgDataUrl) return resolve(null);
    if (_iconPixelCache.has(imgDataUrl)) {
      return resolve(_iconPixelCache.get(imgDataUrl));
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 16;
        const cvs = document.createElement("canvas");
        const ctx = cvs.getContext("2d");
        cvs.width = size;
        cvs.height = size;

        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        // Cắt vùng lõi: bỏ 16% trái/phải, 14% trên, bỏ 24% đáy (nơi chứa số x999/x400)
        const srcX = w * 0.16;
        const srcY = h * 0.14;
        const srcW = w * 0.68;
        const srcH = h * 0.62;

        ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, size, size);
        const raw = ctx.getImageData(0, 0, size, size).data;

        const totalPixels = size * size;
        const pixels = new Float32Array(totalPixels * 3);
        let sumR = 0, sumG = 0, sumB = 0;

        for (let i = 0; i < totalPixels; i++) {
          const r = raw[i * 4];
          const g = raw[i * 4 + 1];
          const b = raw[i * 4 + 2];
          pixels[i * 3] = r;
          pixels[i * 3 + 1] = g;
          pixels[i * 3 + 2] = b;
          sumR += r;
          sumG += g;
          sumB += b;
        }

        const sig = {
          pixels,
          avgR: sumR / totalPixels,
          avgG: sumG / totalPixels,
          avgB: sumB / totalPixels
        };

        if (_iconPixelCache.size > 800) _iconPixelCache.clear();
        _iconPixelCache.set(imgDataUrl, sig);
        resolve(sig);
      } catch (e) {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imgDataUrl;
  });
}

// So sánh trực tiếp 2 ảnh icon: trả về điểm giống nhau từ 0 đến 100 (%)
async function compareIconsDirectly(imgUrlA, imgUrlB) {
  const sigA = await extractCorePixelSignature(imgUrlA);
  const sigB = await extractCorePixelSignature(imgUrlB);
  if (!sigA || !sigB) return 0;

  // 1. Kiểm tra nhanh tông màu chủ đạo (phân biệt ngay Bạch Ngưu Lân trắng vs Hồng Ngưu Lân hồng)
  const avgDiffR = Math.abs(sigA.avgR - sigB.avgR);
  const avgDiffG = Math.abs(sigA.avgG - sigB.avgG);
  const avgDiffB = Math.abs(sigA.avgB - sigB.avgB);
  const globalColorDist = Math.sqrt(avgDiffR * avgDiffR + avgDiffG * avgDiffG + avgDiffB * avgDiffB);
  if (globalColorDist > 42) return 0;

  // 2. So sánh từng điểm ảnh (R, G, B) trên lưới lõi 16x16
  const pA = sigA.pixels;
  const pB = sigB.pixels;
  const count = pA.length / 3;
  let totalDist = 0;
  let matchedPixelCount = 0;

  for (let i = 0; i < count; i++) {
    const dr = pA[i * 3] - pB[i * 3];
    const dg = pA[i * 3 + 1] - pB[i * 3 + 1];
    const db = pA[i * 3 + 2] - pB[i * 3 + 2];
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    totalDist += dist;
    if (dist <= 38) matchedPixelCount++;
  }

  const meanPixelSim = Math.max(0, 100 * (1 - (totalDist / count) / 140));
  const pixelMatchRatio = (matchedPixelCount / count) * 100;

  return Math.round(meanPixelSim * 0.6 + pixelMatchRatio * 0.4);
}

// Giữ tương thích với các file cũ đang gọi computeImageHash & getHammingDistance
function computeImageHash(imgDataUrl) {
  return new Promise((resolve) => {
    if (!imgDataUrl) return resolve("");
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const cvs = document.createElement("canvas");
        const ctx = cvs.getContext("2d");
        cvs.width = 9;
        cvs.height = 8;

        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;

        const srcX = w * 0.18;
        const srcY = h * 0.14;
        const srcW = w * 0.64;
        const srcH = h * 0.64;

        ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, 9, 8);
        const data = ctx.getImageData(0, 0, 9, 8).data;
        let hash = "";
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            const idx1 = (y * 9 + x) * 4;
            const idx2 = (y * 9 + (x + 1)) * 4;
            const gray1 = data[idx1] * 0.299 + data[idx1 + 1] * 0.587 + data[idx1 + 2] * 0.114;
            const gray2 = data[idx2] * 0.299 + data[idx2 + 1] * 0.587 + data[idx2 + 2] * 0.114;
            hash += gray1 > gray2 ? "1" : "0";
          }
        }
        resolve(hash);
      } catch (e) {
        resolve("");
      }
    };
    img.onerror = () => resolve("");
    img.src = imgDataUrl;
  });
}

function getHammingDistance(h1, h2) {
  if (!h1 || !h2 || h1.length !== h2.length) return 999;
  let diff = 0;
  for (let i = 0; i < h1.length; i++) {
    if (h1[i] !== h2[i]) diff++;
  }
  return diff;
}
