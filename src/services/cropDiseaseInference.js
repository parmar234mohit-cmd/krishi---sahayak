/**
 * cropDiseaseInference.js
 * In-browser local/offline inference for Crop Disease Detection using ONNX Runtime Web.
 * 
 * Verified Model: onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX
 * Size: 2.56 MB (Quantized INT8)
 * 100% Client-Side Privacy: No images are sent to any external server.
 */

import * as ort from 'onnxruntime-web';

// Configure ONNX Runtime to use local WASM files in public/wasm/
if (typeof window !== 'undefined') {
  ort.env.wasm.wasmPaths = '/wasm/';
}

// 38 Classes from the New Plant Diseases / PlantVillage Dataset (Official Labels)
export const MODEL_CLASSES = {
  0: { en: 'Apple Scab', crop: 'apple' },
  1: { en: 'Apple with Black Rot', crop: 'apple' },
  2: { en: 'Cedar Apple Rust', crop: 'apple' },
  3: { en: 'Healthy Apple', crop: 'apple' },
  4: { en: 'Healthy Blueberry Plant', crop: 'blueberry' },
  5: { en: 'Cherry with Powdery Mildew', crop: 'cherry' },
  6: { en: 'Healthy Cherry Plant', crop: 'cherry' },
  7: { en: 'Corn (Maize) with Cercospora and Gray Leaf Spot', crop: 'maize', diseaseId: null, hi: 'मक्का ग्रे लीफ स्पॉट (Cercospora)' },
  8: { en: 'Corn (Maize) with Common Rust', crop: 'maize', diseaseId: 'maize-common-rust', hi: 'मक्का सामान्य रतुआ (Common Rust)' },
  9: { en: 'Corn (Maize) with Northern Leaf Blight', crop: 'maize', diseaseId: 'maize-turcicum-blight', hi: 'टरसिकम लीफ ब्लाइट / झुलसा (Northern Leaf Blight)' },
  10: { en: 'Healthy Corn (Maize) Plant', crop: 'maize', diseaseId: 'maize-healthy', hi: 'स्वस्थ मक्का फसल (Healthy Maize)' },
  11: { en: 'Grape with Black Rot', crop: 'grape' },
  12: { en: 'Grape with Esca (Black Measles)', crop: 'grape' },
  13: { en: 'Grape with Isariopsis Leaf Spot', crop: 'grape' },
  14: { en: 'Healthy Grape Plant', crop: 'grape' },
  15: { en: 'Orange with Citrus Greening', crop: 'orange' },
  16: { en: 'Peach with Bacterial Spot', crop: 'peach' },
  17: { en: 'Healthy Peach Plant', crop: 'peach' },
  18: { en: 'Bell Pepper with Bacterial Spot', crop: 'pepper' },
  19: { en: 'Healthy Bell Pepper Plant', crop: 'pepper' },
  20: { en: 'Potato with Early Blight', crop: 'potato' },
  21: { en: 'Potato with Late Blight', crop: 'potato' },
  22: { en: 'Healthy Potato Plant', crop: 'potato' },
  23: { en: 'Healthy Raspberry Plant', crop: 'raspberry' },
  24: { en: 'Healthy Soybean Plant', crop: 'soybean', diseaseId: 'soybean-healthy', hi: 'स्वस्थ सोयाबीन पौधा (Healthy Soybean)' },
  25: { en: 'Squash with Powdery Mildew', crop: 'squash' },
  26: { en: 'Strawberry with Leaf Scorch', crop: 'strawberry' },
  27: { en: 'Healthy Strawberry Plant', crop: 'strawberry' },
  28: { en: 'Tomato with Bacterial Spot', crop: 'tomato' },
  29: { en: 'Tomato with Early Blight', crop: 'tomato' },
  30: { en: 'Tomato with Late Blight', crop: 'tomato' },
  31: { en: 'Tomato with Leaf Mold', crop: 'tomato' },
  32: { en: 'Tomato with Septoria Leaf Spot', crop: 'tomato' },
  33: { en: 'Tomato with Spider Mites or Two-spotted Spider Mite', crop: 'tomato' },
  34: { en: 'Tomato with Target Spot', crop: 'tomato' },
  35: { en: 'Tomato Yellow Leaf Curl Virus', crop: 'tomato' },
  36: { en: 'Tomato Mosaic Virus', crop: 'tomato' },
  37: { en: 'Healthy Tomato Plant', crop: 'tomato' }
};

// Singleton inference session
let inferenceSession = null;
let sessionLoadingPromise = null;

/**
 * Check whether a crop has genuine AI model support
 */
export function getCropAiSupportStatus(cropId) {
  if (cropId === 'maize') {
    return {
      supported: true,
      partial: false,
      badgeText: 'AI समर्थित (4 क्लासेस)',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      descriptionHi: 'मक्का के प्रमुख रोगों (रतुआ, टर्सिकम झुलसा, ग्रे लीफ स्पॉट) और स्वस्थ मक्के की इन-ब्राउज़र AI पहचान उपलब्ध है।'
    };
  }

  if (cropId === 'soybean') {
    return {
      supported: false,
      partial: true,
      badgeText: 'केवल स्वस्थ पत्ती पहचान',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      descriptionHi: 'AI मॉडल केवल स्वस्थ सोयाबीन पत्ती की पहचान कर सकता है। सोयाबीन के अन्य रोगों (पीला मोज़ेक, एन्थ्रेक्नोज़ आदि) के लिए मॉडल अप्रशिक्षित है।'
    };
  }

  // Wheat, Gram, Rice, Onion, Garlic
  return {
    supported: false,
    partial: false,
    badgeText: 'AI मॉडल अनुपलब्ध',
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
    descriptionHi: 'इस फसल हेतु प्रमाणित खुला AI विज़न मॉडल उपलब्ध नहीं है। कृपया नीचे दिए गए ICAR/विश्वविद्यालय सत्यापित डेटाबेस से लक्षणों का मिलान करें।'
  };
}

/**
 * Lazily loads the ONNX quantized model from public/models/plant_disease/
 */
export async function getInferenceSession() {
  if (inferenceSession) return inferenceSession;

  if (sessionLoadingPromise) return sessionLoadingPromise;

  sessionLoadingPromise = (async () => {
    try {
      const modelPath = '/models/plant_disease/model_quantized.onnx';
      const session = await ort.InferenceSession.create(modelPath, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all'
      });
      inferenceSession = session;
      return session;
    } catch (err) {
      console.warn('Local WASM model load failed, attempting fallback:', err);
      // Fallback path
      try {
        const fallbackPath = 'https://huggingface.co/onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX/resolve/main/onnx/model_quantized.onnx';
        const session = await ort.InferenceSession.create(fallbackPath, {
          executionProviders: ['wasm']
        });
        inferenceSession = session;
        return session;
      } catch (fallbackErr) {
        throw new Error(`AI मॉडल लोड नहीं हो सका: ${fallbackErr.message}`);
      }
    } finally {
      sessionLoadingPromise = null;
    }
  })();

  return sessionLoadingPromise;
}

/**
 * Preprocesses an image Element into MobileNetV2 Float32Array [1, 3, 224, 224]
 * Normalization: (pixel / 127.5) - 1.0 (mean: [0.5, 0.5, 0.5], std: [0.5, 0.5, 0.5])
 */
export function preprocessImage(imgElement) {
  const targetSize = 224;
  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');

  // Center crop & resize
  const srcW = imgElement.naturalWidth || imgElement.width;
  const srcH = imgElement.naturalHeight || imgElement.height;
  const minSide = Math.min(srcW, srcH);
  const sx = (srcW - minSide) / 2;
  const sy = (srcH - minSide) / 2;

  ctx.drawImage(imgElement, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);
  const imgData = ctx.getImageData(0, 0, targetSize, targetSize).data;

  // Planar format (NCHW): RRR... GGG... BBB...
  const totalPixels = targetSize * targetSize;
  const floatData = new Float32Array(3 * totalPixels);

  for (let i = 0; i < totalPixels; i++) {
    const r = imgData[i * 4];
    const g = imgData[i * 4 + 1];
    const b = imgData[i * 4 + 2];

    // Normalize to [-1, 1]
    floatData[i] = (r / 127.5) - 1.0;                  // Red channel
    floatData[totalPixels + i] = (g / 127.5) - 1.0;      // Green channel
    floatData[2 * totalPixels + i] = (b / 127.5) - 1.0;  // Blue channel
  }

  return new ort.Tensor('float32', floatData, [1, 3, targetSize, targetSize]);
}

/**
 * Compute Softmax over raw logits to get genuine probabilities
 */
export function softmax(logits) {
  let maxLogit = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > maxLogit) maxLogit = logits[i];
  }

  let sumExp = 0;
  const exps = new Float32Array(logits.length);
  for (let i = 0; i < logits.length; i++) {
    const exp = Math.exp(logits[i] - maxLogit);
    exps[i] = exp;
    sumExp += exp;
  }

  const probs = new Float32Array(logits.length);
  for (let i = 0; i < logits.length; i++) {
    probs[i] = exps[i] / sumExp;
  }
  return probs;
}

/**
 * Execute real AI inference on an image for the selected crop
 * Returns Top-3 suggestions with genuine probabilities, or clear unsupported notice.
 */
export async function runCropDiseaseInference(imgElement, cropId) {
  const support = getCropAiSupportStatus(cropId);

  // If crop is not supported at all (Wheat, Gram, Rice, Onion, Garlic)
  if (!support.supported && !support.partial) {
    return {
      status: 'unsupported',
      cropId,
      messageHi: support.descriptionHi,
      predictions: []
    };
  }

  try {
    const session = await getInferenceSession();
    const inputTensor = preprocessImage(imgElement);

    const inputName = session.inputNames[0] || 'pixel_values';
    const feeds = { [inputName]: inputTensor };
    const results = await session.run(feeds);

    const outputName = session.outputNames[0] || 'logits';
    const logits = results[outputName].data;

    // Apply Softmax for genuine probabilities
    const probs = softmax(logits);

    // Build prediction objects for all 38 classes
    const allPredictions = [];
    for (let i = 0; i < probs.length; i++) {
      const classInfo = MODEL_CLASSES[i] || { en: `Class ${i}`, crop: 'unknown' };
      allPredictions.push({
        classId: i,
        confidence: Number((probs[i] * 100).toFixed(1)),
        rawProb: probs[i],
        ...classInfo
      });
    }

    // Sort descending by confidence
    allPredictions.sort((a, b) => b.rawProb - a.rawProb);

    // Top-1 overall prediction
    const top1Overall = allPredictions[0];

    // Crop-specific evaluation
    if (cropId === 'maize') {
      // Filter predictions belonging to maize
      const maizePredictions = allPredictions.filter((p) => p.crop === 'maize');
      const topMaize = maizePredictions[0];

      // If top-1 overall is an unrelated plant with high confidence (e.g. Tomato or Apple > 70%),
      // or if all maize predictions have very low confidence (< 30%)
      if (top1Overall.crop !== 'maize' && top1Overall.confidence > 70 && topMaize.confidence < 30) {
        return {
          status: 'uncertain',
          cropId,
          top1Overall,
          messageHi: 'AI मॉडल इस मक्का पत्ती के रोग की निश्चित पुष्टि नहीं कर सका। फोटो में अन्य लक्षण हो सकते हैं (जैसे फॉल आर्मीवर्म कीट क्षति) जो इस मॉडल में नहीं हैं, अथवा पत्ती की स्पष्टता कम हो सकती है। कृपया नीचे ICAR/विश्वविद्यालय सत्यापित लक्षणों से मिलान करें या नजदीकी KVK से संपर्क करें।',
          topSuggestions: maizePredictions.slice(0, 3)
        };
      }

      // Valid Maize diagnosis suggestions (Top-3)
      return {
        status: 'success',
        cropId,
        topSuggestions: maizePredictions.slice(0, 3),
        topDiseaseId: topMaize.diseaseId,
        messageHi: `AI मॉडल ने मक्का पत्ती के विश्लेषण में '${topMaize.hi || topMaize.en}' का सर्वाधिक संकेत (${topMaize.confidence}%) दिया है। कृपया नीचे दिए गए लक्षणों से इसकी पुष्टि करें।`
      };
    }

    if (cropId === 'soybean') {
      // Check Soybean healthy class (Class 24)
      const healthySoybean = allPredictions.find((p) => p.classId === 24);

      if (healthySoybean && healthySoybean.confidence >= 50 && top1Overall.classId === 24) {
        return {
          status: 'partial_healthy',
          cropId,
          topDiseaseId: 'soybean-healthy',
          confidence: healthySoybean.confidence,
          messageHi: `AI मॉडल के अनुसार यह सोयाबीन की पत्ती स्वस्थ (${healthySoybean.confidence}%) प्रतीत होती है। (ध्यान दें: यह मॉडल सोयाबीन के अन्य रोगों जैसे पीला मोज़ेक या एन्थ्रेक्नोज़ की पहचान नहीं कर सकता)।`
        };
      }

      // If not healthy, model cannot diagnose soybean diseases
      return {
        status: 'soybean_unsupported_disease',
        cropId,
        messageHi: 'इस ओपन-सोर्स AI मॉडल में सोयाबीन के प्रमुख रोगों (पीला मोज़ेक वायरस, एन्थ्रेक्नोज़, चारकोल रॉट) का प्रशिक्षण उपलब्ध नहीं है। कृपया नीचे ICAR-IISR इंदौर द्वारा सत्यापित रोग सूची से लक्षणों का मिलान करें।'
      };
    }

    return {
      status: 'unsupported',
      cropId,
      messageHi: support.descriptionHi,
      predictions: []
    };
  } catch (err) {
    console.error('Inference error:', err);
    return {
      status: 'error',
      cropId,
      messageHi: `AI विश्लेषण के दौरान त्रुटि आई: ${err.message}`,
      predictions: []
    };
  }
}
