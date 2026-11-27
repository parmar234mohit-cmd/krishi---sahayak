/**
 * imageQualityCheck.js
 * Client-side image quality validation using HTML5 Canvas API.
 * No external library required.
 *
 * Returns: { passed: bool, reason: string, reasonHi: string }
 */

const MIN_WIDTH = 200;
const MIN_HEIGHT = 200;
const MIN_BRIGHTNESS = 30;   // avg luminance below this = too dark
const MAX_BRIGHTNESS = 240;  // avg luminance above this = overexposed / washed out
const MIN_LAPLACIAN_VAR = 80; // below this = blurry

/**
 * Loads an image File into an HTMLImageElement.
 */
function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image could not be loaded'));
    };
    img.src = url;
  });
}

/**
 * Draws the image to an offscreen canvas and returns the pixel data.
 */
function getPixelData(img, maxSide = 400) {
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  return { data: ctx.getImageData(0, 0, w, h).data, w, h };
}

/**
 * Average luminance of the image (0-255).
 */
function computeBrightness(pixels) {
  const { data } = pixels;
  let total = 0;
  const pixelCount = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    // ITU-R BT.601 luminance
    total += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return total / pixelCount;
}

/**
 * Laplacian variance — measures sharpness.
 * Applies a simple 3×3 Laplacian kernel on grayscale.
 * High variance = sharp; low variance = blurry.
 */
function computeLaplacianVariance(pixels) {
  const { data, w, h } = pixels;

  // Build grayscale grid
  const gray = new Float32Array(w * h);
  for (let i = 0; i < gray.length; i++) {
    const p = i * 4;
    gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  // Laplacian kernel: [0,1,0; 1,-4,1; 0,1,0]
  const laplacian = new Float32Array((w - 2) * (h - 2));
  let idx = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const center = gray[y * w + x];
      const val =
        gray[(y - 1) * w + x] +
        gray[(y + 1) * w + x] +
        gray[y * w + (x - 1)] +
        gray[y * w + (x + 1)] -
        4 * center;
      laplacian[idx++] = val;
    }
  }

  // Variance of laplacian values
  let mean = 0;
  for (let i = 0; i < laplacian.length; i++) mean += laplacian[i];
  mean /= laplacian.length;

  let variance = 0;
  for (let i = 0; i < laplacian.length; i++) {
    const diff = laplacian[i] - mean;
    variance += diff * diff;
  }
  variance /= laplacian.length;
  return variance;
}

/**
 * Main quality check function.
 * @param {File} file — image file from input
 * @returns {Promise<{passed: boolean, reason: string, reasonHi: string, details: object}>}
 */
export async function checkImageQuality(file) {
  try {
    const img = await loadImageFromFile(file);

    // 1. Resolution check
    if (img.width < MIN_WIDTH || img.height < MIN_HEIGHT) {
      return {
        passed: false,
        reason: `Image resolution too low (${img.width}×${img.height}). Minimum: ${MIN_WIDTH}×${MIN_HEIGHT} px.`,
        reasonHi: `फोटो का रेजॉल्यूशन बहुत कम है (${img.width}×${img.height} पिक्सेल)। कम से कम ${MIN_WIDTH}×${MIN_HEIGHT} पिक्सेल की फोटो लें।`,
        details: { width: img.width, height: img.height }
      };
    }

    const pixels = getPixelData(img);

    // 2. Brightness check
    const brightness = computeBrightness(pixels);
    if (brightness < MIN_BRIGHTNESS) {
      return {
        passed: false,
        reason: `Image too dark (avg luminance: ${brightness.toFixed(1)}).`,
        reasonHi: `फोटो बहुत अंधेरी है। अच्छी रोशनी में (धूप में या खिड़की के पास) फोटो लें।`,
        details: { brightness: brightness.toFixed(1) }
      };
    }
    if (brightness > MAX_BRIGHTNESS) {
      return {
        passed: false,
        reason: `Image overexposed / too bright (avg luminance: ${brightness.toFixed(1)}).`,
        reasonHi: `फोटो बहुत अधिक चमकीली या सफेद है। सीधी धूप में कैमरे को न रखें, थोड़ी छाया में फोटो लें।`,
        details: { brightness: brightness.toFixed(1) }
      };
    }

    // 3. Blur check (Laplacian variance)
    const lapVar = computeLaplacianVariance(pixels);
    if (lapVar < MIN_LAPLACIAN_VAR) {
      return {
        passed: false,
        reason: `Image is blurry (Laplacian variance: ${lapVar.toFixed(1)}).`,
        reasonHi: `फोटो धुंधली है। कैमरे को स्थिर रखें और पत्ती के नज़दीक जाकर स्पष्ट फोटो लें।`,
        details: { laplacianVariance: lapVar.toFixed(1) }
      };
    }

    return {
      passed: true,
      reason: 'Image quality is acceptable.',
      reasonHi: 'फोटो की गुणवत्ता ठीक है।',
      details: {
        width: img.width,
        height: img.height,
        brightness: brightness.toFixed(1),
        laplacianVariance: lapVar.toFixed(1)
      }
    };
  } catch (err) {
    return {
      passed: false,
      reason: `Could not process image: ${err.message}`,
      reasonHi: 'फोटो प्रोसेस नहीं हो सकी। कृपया दूसरी फोटो चुनें।',
      details: {}
    };
  }
}
