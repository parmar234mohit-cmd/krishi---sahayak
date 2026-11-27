import React, { useState, useRef, useEffect } from 'react';
import {
  ScanEye,
  Camera,
  Image as ImageIcon,
  UploadCloud,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  Info,
  Layers,
  FlaskConical,
  Sprout,
  X,
  RotateCcw,
  PhoneCall,
  Search,
  Check,
  HelpCircle,
  AlertCircle,
  Cpu,
  Lock,
  ArrowRight
} from 'lucide-react';
import { MP_CROPS, MP_DISEASES } from '../../data/mpCropDiseases';
import { checkImageQuality } from '../../utils/imageQualityCheck';
import {
  runCropDiseaseInference,
  getCropAiSupportStatus
} from '../../services/cropDiseaseInference';

export default function DiseaseDiagnosisSection() {
  // Selected Crop (default: Soybean - MP's #1 crop)
  const [selectedCropId, setSelectedCropId] = useState('soybean');
  
  // Selected Disease within current crop
  const [selectedDiseaseId, setSelectedDiseaseId] = useState(() => {
    return MP_DISEASES['soybean']?.[0]?.id || '';
  });

  // Image Upload State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [imageChecking, setImageChecking] = useState(false);
  const [qualityResult, setQualityResult] = useState(null);

  // AI Inference State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // Search & Filter within diseases of selected crop
  const [symptomFilter, setSymptomFilter] = useState('');

  // Refs for native file inputs and image preview
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const previewImgRef = useRef(null);

  // Current crop object
  const currentCrop = MP_CROPS.find((c) => c.id === selectedCropId) || MP_CROPS[0];
  
  // Available diseases for current crop
  const cropDiseases = MP_DISEASES[selectedCropId] || [];

  // AI Support status for current crop
  const cropAiStatus = getCropAiSupportStatus(selectedCropId);

  // When crop changes, update selected disease & reset AI results
  const handleCropChange = (cropId) => {
    setSelectedCropId(cropId);
    const newDiseases = MP_DISEASES[cropId] || [];
    if (newDiseases.length > 0) {
      setSelectedDiseaseId(newDiseases[0].id);
    } else {
      setSelectedDiseaseId('');
    }
    setSymptomFilter('');
    setAiResult(null);
  };

  // Currently active disease details
  const activeDisease = cropDiseases.find((d) => d.id === selectedDiseaseId) || cropDiseases[0];

  // Filtered diseases based on symptom search
  const filteredDiseases = cropDiseases.filter((d) => {
    if (!symptomFilter.trim()) return true;
    const query = symptomFilter.toLowerCase();
    return (
      d.nameHi.toLowerCase().includes(query) ||
      d.nameEn.toLowerCase().includes(query) ||
      d.symptoms.toLowerCase().includes(query) ||
      d.pathogenType.toLowerCase().includes(query)
    );
  });

  // Execute AI Inference on the loaded image
  const executeInference = async (imgEl, cropId) => {
    if (!imgEl) return;
    setAiLoading(true);
    setAiResult(null);

    try {
      const res = await runCropDiseaseInference(imgEl, cropId);
      setAiResult(res);

      // If inference yielded a top disease ID that exists in current crop, auto-select it
      if (res.status === 'success' && res.topDiseaseId) {
        const matched = cropDiseases.find((d) => d.id === res.topDiseaseId);
        if (matched) {
          setSelectedDiseaseId(res.topDiseaseId);
        }
      } else if (res.status === 'partial_healthy' && res.topDiseaseId) {
        setSelectedDiseaseId('soybean-healthy');
      }
    } catch (err) {
      console.error('Inference error:', err);
      setAiResult({
        status: 'error',
        messageHi: `AI प्रोसेसिंग में समस्या आई: ${err.message}`
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Handle image selection (from either camera or gallery)
  const processImageFile = async (file) => {
    if (!file) return;

    // Create preview
    const previewUrl = URL.createObjectURL(file);
    setImageFile(file);
    setImagePreviewUrl(previewUrl);
    setImageChecking(true);
    setQualityResult(null);
    setAiResult(null);

    try {
      const result = await checkImageQuality(file);
      setQualityResult(result);

      // If quality passed, trigger AI inference
      if (result.passed) {
        // Wait for preview image to render in DOM
        setTimeout(() => {
          if (previewImgRef.current) {
            executeInference(previewImgRef.current, selectedCropId);
          }
        }, 100);
      }
    } catch (err) {
      setQualityResult({
        passed: false,
        reason: 'Error validating image',
        reasonHi: 'फोटो की जांच में समस्या आई। कृपया दूसरी फोटो चुनकर प्रयास करें।'
      });
    } finally {
      setImageChecking(false);
    }
  };

  const handleCameraChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    e.target.value = '';
  };

  const handleGalleryChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    e.target.value = '';
  };

  const handleRemoveImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    setQualityResult(null);
    setImageChecking(false);
    setAiResult(null);
    setAiLoading(false);
  };

  // Clean up blob URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      
      {/* Header bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <ScanEye className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                फसल रोग पहचान व उपचार
              </h2>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-teal-100 text-teal-800 border border-teal-200">
                मध्य प्रदेश की 7 प्रमुख फसलें
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-600" />
                <span>100% इन-ब्राउज़र प्राइवेट AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ICAR, JNKVV जबलपुर, RVSKVV ग्वालियर एवं CIBRC भारत सरकार द्वारा सत्यापित सटीक उपचार
            </p>
          </div>
        </div>

        {/* Kisan Call Center badge */}
        <a
          href="tel:18001801551"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto shrink-0"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>कृषि वैज्ञानिक सलाह: 1800-180-1551</span>
        </a>
      </div>

      <div className="p-4 sm:p-6 space-y-6">

        {/* 1. Crop Selector (7 Madhya Pradesh Crops) */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Sprout className="w-4 h-4 text-emerald-600" />
              <span>चरण 1: अपनी फसल चुनें ({MP_CROPS.length} फसलें उपलब्ध):</span>
            </label>
            <span className="text-[11px] text-slate-500 font-medium">
              वर्तमान चयन: <strong className="text-emerald-800">{currentCrop.nameHi}</strong>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {MP_CROPS.map((crop) => {
              const isSelected = selectedCropId === crop.id;
              const aiStatus = getCropAiSupportStatus(crop.id);
              return (
                <button
                  key={crop.id}
                  onClick={() => handleCropChange(crop.id)}
                  type="button"
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center relative last:col-span-2 sm:last:col-span-1 ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/90 text-emerald-950 font-bold shadow-xs ring-2 ring-emerald-500/30'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium'
                  }`}
                >
                  <span className="text-sm block">{crop.nameHi}</span>
                  <span className="text-[10px] text-slate-500 block">{crop.nameEn}</span>
                  <span className={`text-[9px] mt-1 px-1.5 py-0.5 rounded-full font-semibold ${
                    isSelected ? 'bg-emerald-200/80 text-emerald-900' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {crop.season}
                  </span>
                  {isSelected && (
                    <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                  {/* Small AI availability badge */}
                  <span className={`text-[8px] font-bold mt-1 px-1 rounded ${
                    aiStatus.supported
                      ? 'bg-emerald-100 text-emerald-800'
                      : aiStatus.partial
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {aiStatus.supported ? 'AI समर्थित' : aiStatus.partial ? 'AI आंशिक' : 'लक्षण मिलान'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Lead Institute Info Banner & AI Support Notice */}
          <div className="mt-2 text-[11px] text-slate-600 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
            <div>
              <strong>अनुसंधान केंद्र: </strong> {currentCrop.leadInstitute}
              <span className="text-slate-400 hidden sm:inline ml-2">({currentCrop.scientificName})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${cropAiStatus.badgeColor}`}>
                {cropAiStatus.badgeText}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Photo Upload Section (Camera & Gallery Options) */}
        <div>
          <label className="text-xs sm:text-sm font-bold text-slate-800 block mb-2 flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-teal-600" />
            <span>चरण 2: रोगग्रस्त पत्ती या पौधे की फोटो लें / चुनें:</span>
          </label>

          {/* Hidden HTML5 File Inputs */}
          {/* Mobile Camera Input (forces back camera) */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleCameraChange}
            className="hidden"
            id="camera-capture-input"
          />
          {/* Gallery File Input */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryChange}
            className="hidden"
            id="gallery-upload-input"
          />

          {!imagePreviewUrl ? (
            /* Upload Buttons Container */
            <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-5 sm:p-6 bg-slate-50/60 transition-all">
              <div className="max-w-md mx-auto text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <UploadCloud className="w-6 h-6" />
                </div>
                
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    पत्ती या तने की साफ फोटो अपलोड करें
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    सटीक मिलान हेतु दिन के उजाले में पत्ती के करीब जाकर फोटो खींचें
                  </p>
                </div>

                {/* Two Distinct Mobile Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    <span>कैमरे से फोटो खींचें</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <ImageIcon className="w-4 h-4 text-slate-600" />
                    <span>गैलरी / फाइल से चुनें</span>
                  </button>
                </div>

                <p className="text-[11px] text-slate-400 pt-1">
                  100% प्राइवेट: आपकी फोटो फोन से बाहर किसी सर्वर पर अपलोड नहीं होगी • सुरक्षित स्थानीय विश्लेषण
                </p>
              </div>
            </div>
          ) : (
            /* Image Preview & Quality Check Panel */
            <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/70 space-y-4">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                
                {/* Photo Thumbnail */}
                <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-xl overflow-hidden border border-slate-200 bg-black shrink-0 shadow-xs">
                  <img
                    ref={previewImgRef}
                    src={imagePreviewUrl}
                    alt="Uploaded Crop Leaf"
                    className="w-full h-full object-cover"
                    onLoad={() => {
                      if (qualityResult?.passed && !aiResult && !aiLoading) {
                        executeInference(previewImgRef.current, selectedCropId);
                      }
                    }}
                  />
                  {(imageChecking || aiLoading) && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white text-xs font-semibold gap-1 p-2 text-center">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>{imageChecking ? 'गुणवत्ता जांच हो रही है...' : 'AI मॉडल विश्लेषण जारी है...'}</span>
                    </div>
                  )}
                </div>

                {/* Preview Actions & Info */}
                <div className="flex-1 w-full space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block truncate max-w-[220px]">
                        {imageFile?.name || 'फोटो'}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {imageFile?.size ? `${(imageFile.size / 1024).toFixed(1)} KB` : ''}
                      </span>
                    </div>

                    {/* Quality badge */}
                    {qualityResult && (
                      <span className={`text-[11px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1 border ${
                        qualityResult.passed
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}>
                        {qualityResult.passed ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>गुणवत्ता उपयुक्त</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            <span>गुणवत्ता चेतावनी</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  {/* Retake and Remove Action Buttons */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>कैमरा रीटेक</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>गैलरी से बदलें</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>फोटो हटाएं</span>
                    </button>
                  </div>

                  {/* Quality Instructions */}
                  {qualityResult && !qualityResult.passed && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-950">
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>फोटो स्पष्ट नहीं है:</span>
                      </div>
                      <p className="leading-relaxed pl-5">
                        {qualityResult.reasonHi}
                      </p>
                      <div className="pl-5 pt-1 text-[11px] text-amber-800">
                        सुझाव: कैमरे को स्थिर रखकर, तेज धूप से थोड़ा बचाकर पत्ती पर फोकस करें।
                      </div>
                    </div>
                  )}

                  {qualityResult && qualityResult.passed && !aiLoading && !aiResult && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>फोटो की गुणवत्ता ठीक है।</span>
                      </span>
                      {(cropAiStatus.supported || cropAiStatus.partial) && (
                        <button
                          onClick={() => executeInference(previewImgRef.current, selectedCropId)}
                          className="w-full sm:w-auto px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Cpu className="w-3.5 h-3.5" />
                          <span>AI स्कैन चलाएं</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}
        </div>

        {/* 3. AI Prediction Result Panel (Local In-Browser Inference) */}
        {aiResult && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    लोकल AI विज़न विश्लेषण परिणाम (MobileNetV2 ONNX)
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    100% प्राइवेट • डिवाइस पर इन-ब्राउज़र निष्पादित (शून्य सर्वर अपलोड)
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                सत्यापित खुला मॉडल
              </span>
            </div>

            {/* AI Result Status Messages */}
            {aiResult.status === 'success' && aiResult.topSuggestions && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  <span className="font-bold block text-sm text-emerald-950 mb-1">
                    शीर्ष संभावित AI सुझाव (Top Suggestions):
                  </span>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    {aiResult.messageHi}
                  </p>
                </div>

                {/* Suggestions List with real model confidence bars */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {aiResult.topSuggestions.map((sug, idx) => {
                    const isSelected = sug.diseaseId && selectedDiseaseId === sug.diseaseId;
                    return (
                      <button
                        key={sug.classId}
                        onClick={() => {
                          if (sug.diseaseId) {
                            setSelectedDiseaseId(sug.diseaseId);
                          }
                        }}
                        type="button"
                        className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50 shadow-xs ring-2 ring-emerald-500/30'
                            : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-bold text-slate-500">
                              सुझाव #{idx + 1}
                            </span>
                            <span className="text-xs font-black text-emerald-700">
                              {sug.confidence}%
                            </span>
                          </div>
                          <h5 className="text-xs font-bold text-slate-900 line-clamp-1">
                            {sug.hi || sug.en}
                          </h5>
                          <span className="text-[10px] text-slate-500 italic block mt-0.5">
                            {sug.en}
                          </span>
                        </div>

                        {/* Confidence Progress Bar */}
                        <div className="mt-2.5">
                          <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(100, Math.max(5, sug.confidence))}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-emerald-800 font-semibold mt-1.5 block flex items-center justify-between">
                            <span>सत्यापित उपचार देखें</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>महत्वपूर्ण सूचना:</strong> AI परिणाम केवल एक तकनीकी अनुमान है, अंतिम निर्णय नहीं। रासायनिक दवा का छिड़काव करने से पूर्व नीचे दिए गए दृश्य लक्षणों से अपने खेत की पत्ती का शत-प्रतिशत मिलान अवश्य करें।
                  </span>
                </div>
              </div>
            )}

            {aiResult.status === 'partial_healthy' && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-2">
                <div className="font-bold text-sm flex items-center gap-1.5 text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>स्वस्थ पत्ती संकेत (कॉन्फिडेंस: {aiResult.confidence}%)</span>
                </div>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  {aiResult.messageHi}
                </p>
              </div>
            )}

            {aiResult.status === 'soybean_unsupported_disease' && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
                <div className="font-bold text-sm flex items-center gap-1.5 text-amber-900">
                  <Info className="w-4 h-4 text-amber-700" />
                  <span>सोयाबीन रोग AI अनुपलब्ध:</span>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  {aiResult.messageHi}
                </p>
                <div className="pt-1 text-[11px] text-amber-900 font-semibold">
                  कृपया नीचे ICAR-IISR इंदौर द्वारा सत्यापित पीला मोज़ेक, एन्थ्रेक्नोज़ और चारकोल रॉट के प्रामाणिक लक्षण देखकर सही उपचार चुनें।
                </div>
              </div>
            )}

            {aiResult.status === 'uncertain' && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
                <div className="font-bold text-sm flex items-center gap-1.5 text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-700" />
                  <span>अनिश्चित AI परिणाम (कम स्पष्टता / अप्रशिक्षित लक्षण):</span>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  {aiResult.messageHi}
                </p>
                <div className="pt-1 text-[11px] text-amber-900 flex items-center gap-2">
                  <span>निशुल्क वैज्ञानिक सलाह हेतु:</span>
                  <a
                    href="tel:18001801551"
                    className="font-bold text-emerald-800 underline flex items-center gap-1"
                  >
                    <PhoneCall className="w-3 h-3" /> 1800-180-1551 पर कॉल करें
                  </a>
                </div>
              </div>
            )}

            {aiResult.status === 'error' && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900">
                {aiResult.messageHi}
              </div>
            )}
          </div>
        )}

        {/* 4. Transparent AI Status Banner for Unsupported Crops */}
        {(!cropAiStatus.supported && !cropAiStatus.partial) && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 text-xs text-slate-700 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <span className="font-bold text-slate-900">
                  सत्यापित विश्वविद्यालय डेटाबेस सक्रिय • फसल: {currentCrop.nameHi}
                </span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                AI विज़न मॉडल: इस फसल हेतु अप्रशिक्षित
              </span>
            </div>
            <p className="leading-relaxed text-slate-600 text-[11px]">
              <strong>पारदर्शी वैज्ञानिक सूचना:</strong> वैश्विक ओपन-सोर्स AI विज़न डेटासेट्स (PlantVillage/PlantDoc) में <strong>{currentCrop.nameHi}</strong> के रोगों का मॉडल उपलब्ध नहीं है। 
              कृषि सहायक प्लेटफ़ॉर्म किसानों को कभी भी फर्जी या मनगढ़ंत AI भविष्यवाणियां नहीं दिखाता। 
              इसके स्थान पर, <strong>{currentCrop.leadInstitute}</strong> और CIBRC द्वारा 
              सत्यापित <strong>{cropDiseases.length} रोगों व अधिकृत रसायनों का डेटाबेस</strong> नीचे उपलब्ध है। 
              अपनी फसल में दिखने वाले लक्षणों के आधार पर सही रोग का चयन करें।
            </p>
          </div>
        )}

        {/* 5. Verified Disease Selector for Chosen Crop */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-600" />
                <span>चरण 3: {currentCrop.nameHi} के सत्यापित रोग व लक्षण ({cropDiseases.length} विकल्प):</span>
              </label>
              <span className="text-[11px] text-slate-500">
                लक्षणों के आधार पर उपयुक्त रोग पर टैप करके आधिकारिक उपचार देखें
              </span>
            </div>

            {/* Symptom Search Box */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={symptomFilter}
                onChange={(e) => setSymptomFilter(e.target.value)}
                placeholder="लक्षण खोजें (उदा. पीला, धब्बे, सूखा)..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
              />
              {symptomFilter && (
                <button
                  onClick={() => setSymptomFilter('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Disease Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {filteredDiseases.map((d) => {
              const isSelected = selectedDiseaseId === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => setSelectedDiseaseId(d.id)}
                  type="button"
                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/80 shadow-xs ring-2 ring-emerald-500/30'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${d.badgeColor}`}>
                        {d.severityLevel}
                      </span>
                      {isSelected && (
                        <span className="text-emerald-700 flex items-center text-[10px] font-bold gap-0.5">
                          <Check className="w-3 h-3" /> चुना गया
                        </span>
                      )}
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {d.nameHi}
                    </h5>
                    <p className="text-[10px] text-slate-500 italic truncate mt-0.5">
                      {d.nameEn}
                    </p>
                    <p className="text-[11px] text-slate-600 line-clamp-2 mt-1.5">
                      {d.symptoms}
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                    <span className="truncate max-w-[150px]">{d.pathogenType}</span>
                    <span className="text-emerald-700 font-semibold shrink-0">उपचार देखें →</span>
                  </div>
                </button>
              );
            })}
          </div>

          {filteredDiseases.length === 0 && (
            <div className="text-center py-6 text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
              इस खोज शब्द के लिए कोई रोग नहीं मिला। कृपया दूसरा लक्षण खोजें।
            </div>
          )}
        </div>

        {/* 6. Detailed Diagnosis & Verified Remedy Prescription Card */}
        {activeDisease && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 sm:p-6 space-y-4">
            
            {/* Report Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
              <div>
                <span className="text-[11px] uppercase font-bold text-slate-500 tracking-wider">
                  सत्यापित रोग पहचान विवरण • फसल: {currentCrop.nameHi} ({currentCrop.nameEn})
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
                  {activeDisease.nameHi}
                </h3>
                <span className="text-xs text-slate-600 font-medium">
                  {activeDisease.nameEn} • {activeDisease.pathogenType}
                </span>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className={`text-xs font-bold px-3 py-1.5 rounded-xl border ${activeDisease.badgeColor}`}>
                  {activeDisease.severityLevel}
                </span>
              </div>
            </div>

            {/* Symptoms & Favorable Conditions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Symptoms */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs font-bold text-slate-800 block mb-1.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  पहचाने गए मुख्य दृश्य लक्षण:
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {activeDisease.symptoms}
                </p>
              </div>

              {/* Favorable Conditions */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                <span className="text-xs font-bold text-slate-800 block mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-teal-600" />
                  रोग के अनुकूल मौसमी दशाएं:
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {activeDisease.favorableConditions}
                </p>
              </div>

            </div>

            {/* Remedies: Organic vs Chemical (Verified Only) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Organic Solution */}
              <div className="bg-emerald-50/90 p-4 sm:p-5 rounded-xl border border-emerald-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <Sprout className="w-4 h-4 text-emerald-700" />
                    जैविक व प्राकृतिक उपचार (सुरक्षित):
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-200 text-emerald-900">
                    पर्यावरण अनुकूल
                  </span>
                </div>
                <div className="text-xs sm:text-sm text-emerald-900 leading-relaxed whitespace-pre-line">
                  {activeDisease.organicManagement}
                </div>
              </div>

              {/* Chemical Solution (CIBRC Verified) */}
              <div className="bg-amber-50/90 p-4 sm:p-5 rounded-xl border border-amber-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4 text-amber-700" />
                    रासायनिक समाधान (CIBRC अधिकृत खुराक):
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                    वैज्ञानिक अनुशंसा
                  </span>
                </div>
                <div className="text-xs sm:text-sm text-amber-950 leading-relaxed whitespace-pre-line">
                  {activeDisease.chemicalManagement}
                </div>
              </div>

            </div>

            {/* Prevention & Official Source */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              
              <div className="md:col-span-2 p-3.5 bg-white rounded-xl border border-slate-200 flex items-start gap-2.5 text-xs text-slate-600">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">भविष्य में रोकथाम व रोगरोधी किस्में: </span>
                  {activeDisease.preventionTips}
                </div>
              </div>

              <div className="p-3.5 bg-white rounded-xl border border-slate-200 flex items-start gap-2 text-xs text-slate-500">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-700 block">सत्यापित आधिकारिक स्रोत:</span>
                  <span className="text-[11px] text-slate-600">{activeDisease.officialSource}</span>
                </div>
              </div>

            </div>

            {/* Safety Caution Notice */}
            <div className="p-3 bg-red-50/80 rounded-xl border border-red-200 text-[11px] text-red-900 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>कीटनाशक सुरक्षा निर्देश:</strong> किसी भी रासायनिक दवा का छिड़काव करते समय मुंह पर मास्क और हाथों में दस्ताने अवश्य पहनें। तेज धूप या तेज हवा के समय छिड़काव न करें। दवा का उपयोग केवल अनुशंसित मात्रा (प्रति एकड़ पानी के अनुपात) में ही करें।
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
