/**
 * मध्य प्रदेश की 7 प्रमुख फसलों का आधिकारिक एवं सत्यापित रोग डेटाबेस
 * Verified Disease & Pest Database for 7 Madhya Pradesh Crops
 * 
 * अधिकृत स्रोत:
 * 1. ICAR-IISR (भारतीय सोयाबीन अनुसंधान संस्थान, इंदौर, मध्य प्रदेश)
 * 2. ICAR-IIWBR (भारतीय गेहूं एवं जौ अनुसंधान संस्थान, करनाल)
 * 3. JNKVV (जवाहरलाल नेहरू कृषि विश्वविद्यालय, जबलपुर, मध्य प्रदेश)
 * 4. RVSKVV (राजमाता विजयाराजे सिंधिया कृषि विश्वविद्यालय, ग्वालियर, मध्य प्रदेश)
 * 5. ICAR-NRRI (राष्ट्रीय चावल अनुसंधान संस्थान)
 * 6. ICAR-IIMR (भारतीय मक्का अनुसंधान संस्थान)
 * 7. ICAR-DOGR (प्याज एवं लहसुन अनुसंधान निदेशालय)
 * 8. CIBRC (केंद्रीय कीटनाशी बोर्ड एवं पंजीकरण समिति, भारत सरकार - अधिकृत रसायन एवं खुराक)
 */

export const MP_CROPS = [
  {
    id: 'soybean',
    nameHi: 'सोयाबीन',
    nameEn: 'Soybean',
    scientificName: 'Glycine max',
    season: 'खरीफ (Kharif)',
    leadInstitute: 'ICAR-IISR, इंदौर (म.प्र.)',
    description: 'मध्य प्रदेश की मुख्य तिलहनी नकदी फसल, मुख्य रूप से मालवा, निमाड़ और महाकौशल क्षेत्र में बोई जाती है।'
  },
  {
    id: 'wheat',
    nameHi: 'गेहूं',
    nameEn: 'Wheat',
    scientificName: 'Triticum aestivum',
    season: 'रबी (Rabi)',
    leadInstitute: 'ICAR-IIWBR / JNKVV, जबलपुर',
    description: 'मध्य प्रदेश की सबसे प्रमुख रबी खाद्यान्न फसल (शरबती, लोक-1, GW-322 आदि)।'
  },
  {
    id: 'gram',
    nameHi: 'चना',
    nameEn: 'Gram / Chickpea',
    scientificName: 'Cicer arietinum',
    season: 'रबी (Rabi)',
    leadInstitute: 'JNKVV, जबलपुर / RVSKVV, ग्वालियर',
    description: 'कम पानी में उच्च आय देने वाली दलहनी फसल, मालवा व बुंदेलखंड में प्रमुखता से प्रचलित।'
  },
  {
    id: 'rice',
    nameHi: 'धान (चावल)',
    nameEn: 'Rice / Paddy',
    scientificName: 'Oryza sativa',
    season: 'खरीफ (Kharif)',
    leadInstitute: 'ICAR-NRRI / JNKVV (चावल अनुसंधान केंद्र, बड़वानी)',
    description: 'बालाघाट, शहडोल, रीवा व नर्मदा घाटी क्षेत्र की प्रमुख खाद्यान्न फसल।'
  },
  {
    id: 'maize',
    nameHi: 'मक्का',
    nameEn: 'Maize / Corn',
    scientificName: 'Zea mays',
    season: 'खरीफ व रबी (Kharif & Rabi)',
    leadInstitute: 'ICAR-IIMR / RVSKVV (कृषि कॉलेज, छिंदवाड़ा)',
    description: 'छिंदवाड़ा (कॉर्न सिटी), झाबुआ, धार और रतलाम की प्रमुख बहुउपयोगी फसल।'
  },
  {
    id: 'onion',
    nameHi: 'प्याज',
    nameEn: 'Onion',
    scientificName: 'Allium cepa',
    season: 'रबी व खरीफ (Rabi & Kharif)',
    leadInstitute: 'ICAR-DOGR / उद्यानिकी विभाग म.प्र.',
    description: 'शाजापुर, खंडवा, देवास, इंदौर व नीमच क्षेत्र की प्रमुख वाणिज्यिक बागवानी फसल।'
  },
  {
    id: 'garlic',
    nameHi: 'लहसुन',
    nameEn: 'Garlic',
    scientificName: 'Allium sativum',
    season: 'रबी (Rabi)',
    leadInstitute: 'ICAR-DOGR / RVSKVV (उद्यानिकी कॉलेज, मंदसौर)',
    description: 'मंदसौर (रियावन लहसुन), नीमच, रतलाम व उज्जैन की अत्यंत लाभकारी नकदी मसाला फसल।'
  }
];

export const MP_DISEASES = {
  // ==========================================
  // 1. सोयाबीन (Soybean)
  // ==========================================
  soybean: [
    {
      id: 'soybean-ymv',
      cropId: 'soybean',
      nameHi: 'पीला मोज़ेक वायरस (Yellow Mosaic Virus)',
      nameEn: 'Soybean Yellow Mosaic Virus (YMV)',
      pathogenType: 'वायरस (Virus) - सफेद मक्खी (Bemisia tabaci) द्वारा संचारित',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'पत्तियों की शिराओं के बीच चमकीले पीले रंग के अनियमित चकत्ते उभरते हैं। बाद में पूरी पत्ती पीली पड़ जाती है तथा पौधे की वृद्धि रुक जाती है। फलियों में दाने छोटे और सिकुड़े बनते हैं।',
      favorableConditions: '28-35°C तापमान, रुक-रुक कर वर्षा और उच्च आर्द्रता, जिसमें सफेद मक्खी की संख्या तेजी से बढ़ती है।',
      organicManagement: '1. पीला चिपचिपा प्रपंच (Yellow Sticky Traps) प्रति एकड़ 10-12 लगाएं।\n2. प्रारंभिक अवस्था में 5% नीम के बीज का काढ़ा (NSKE) या नीम तेल (10,000 PPM @ 2 मिली/लीटर) छिड़कें।\n3. रोगग्रस्त पौधों को खेत से उखाड़कर तुरंत नष्ट करें।',
      chemicalManagement: 'सफेद मक्खी के नियंत्रण हेतु (CIBRC अधिकृत):\n- थायमेथोक्सम 25% WG की 40 ग्राम मात्रा प्रति एकड़ 200 लीटर पानी में, अथवा\n- एसिटामिप्रिड 20% SP की 50 ग्राम मात्रा प्रति एकड़ 200 लीटर पानी में घोलकर छिड़काव करें।',
      preventionTips: 'रोगरोधी किस्में लगाएं जैसे JS-2034, JS-2069, JS-2098, NRC-138। बुवाई से पहले बीजोपचार थायमेथोक्सम 30% FS (@ 3 मिली/किग्रा बीज) से अवश्य करें।',
      officialSource: 'ICAR-IISR इंदौर, सोयाबीन एडवाइजरी एवं CIBRC कीटनाशक सूची'
    },
    {
      id: 'soybean-anthracnose',
      cropId: 'soybean',
      nameHi: 'एन्थ्रेक्नोज़ / फली झुलसा (Anthracnose / Pod Blight)',
      nameEn: 'Anthracnose (Colletotrichum truncatum)',
      pathogenType: 'कवक / फफूंद (Fungus)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'पत्तियों की शिराएं भूरी व लाल हो जाती हैं। तनों और फलियों पर भूरे-काले धंसे हुए धब्बे बनते हैं जिन पर काले रंग के छोटे दाने (एसरवुली) दिखाई देते हैं। फलियां सूखकर झुलस जाती हैं।',
      favorableConditions: 'लगातार 2-3 दिन तक बारिश, 26-30°C तापमान और 85% से अधिक हवा में नमी।',
      organicManagement: '1. बीजोपचार ट्राइकोडर्मा विरिडी (Trichoderma viride @ 5-10 ग्राम/किग्रा बीज) से करें।\n2. जलभराव न होने दें तथा उचित जलनिकासी नाली बनाएं।',
      chemicalManagement: 'फफूंदनाशक छिड़काव (CIBRC अधिकृत):\n- टेबुकोनाजोल 25.9% EC @ 250 मिली प्रति एकड़ 200 लीटर पानी में, अथवा\n- पायराक्लोस्ट्रोबिन 20% WG @ 150-200 ग्राम प्रति एकड़ 200 लीटर पानी में।',
      preventionTips: 'प्रमाणित बीजों का प्रयोग करें। एक ही खेत में लगातार सोयाबीन न लगाएं, फसल चक्र अपनाएं।',
      officialSource: 'ICAR-IISR इंदौर एवं JNKVV जबलपुर'
    },
    {
      id: 'soybean-charcoal-rot',
      cropId: 'soybean',
      nameHi: 'चारकोल रॉट / तना सूखा रोग',
      nameEn: 'Charcoal Rot (Macrophomina phaseolina)',
      pathogenType: 'मृदा जनित कवक (Soil-borne Fungus)',
      severityLevel: 'मध्यम से गंभीर (Moderate to High)',
      badgeColor: 'bg-orange-100 text-orange-900 border-orange-300',
      symptoms: 'पौधा समय से पहले सूखने लगता है। तने की छाल छीलने पर अंदर राख (चारकोल) जैसे काले बारीक दानेदार कवक पिंड (माइक्रोस्क्लेरोशिया) दिखाई देते हैं। जड़ें सड़ी हुई निकलती हैं।',
      favorableConditions: 'फूल आने या फली बनने के समय सूखा पड़ना तथा मृदा तापमान 32-35°C से अधिक होना।',
      organicManagement: '1. गोबर की खाद (FYM) में ट्राइकोडर्मा हरजिएनम मिलाकर खेत की तैयारी के समय डालें।\n2. खेत में नमी बनाए रखने हेतु यथासंभव हल्की सिंचाई करें।',
      chemicalManagement: 'यह मुख्य रूप से मृदा जनित रोग है, इसलिए खड़ा छिड़काव बहुत प्रभावी नहीं होता। बीजोपचार ही सबसे प्रभावी है:\n- कार्बोक्जिन 37.5% + थायरम 37.5% DS @ 2.5 ग्राम/किग्रा बीज।',
      preventionTips: 'गहरी जुताई करें। रोगरोधी किस्में (जैसे JS-9752) चुनें। लंबे सूखे की स्थिति में नमी संरक्षण के उपाय करें।',
      officialSource: 'ICAR-IISR इंदौर वैज्ञानिक बुलेटिन'
    },
    {
      id: 'soybean-healthy',
      cropId: 'soybean',
      nameHi: 'स्वस्थ सोयाबीन फसल (Healthy Crop)',
      nameEn: 'Healthy Soybean Foliage',
      pathogenType: 'कोई रोग नहीं (None)',
      severityLevel: 'सुरक्षित (Normal)',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      symptoms: 'पत्तियां हरी, चमकदार और एकसमान हैं। शिराओं में कोई पीलापन, धब्बे या कीट विष्ठा मौजूद नहीं है।',
      favorableConditions: 'अनुकूल कृषि मौसम।',
      organicManagement: 'समय पर उचित पोषण एवं जैविक सुरक्षा उपाय जारी रखें।',
      chemicalManagement: 'किसी रासायनिक दवा की आवश्यकता नहीं है।',
      preventionTips: 'खेत की नियमित निगरानी (सप्ताह में दो बार) जारी रखें।',
      officialSource: 'ICAR-IISR फील्ड गाइड'
    }
  ],

  // ==========================================
  // 2. गेहूं (Wheat)
  // ==========================================
  wheat: [
    {
      id: 'wheat-yellow-rust',
      cropId: 'wheat',
      nameHi: 'पीला रतुआ / हल्दी रोग (Stripe / Yellow Rust)',
      nameEn: 'Stripe Rust (Puccinia striiformis)',
      pathogenType: 'वायु जनित कवक (Airborne Fungus)',
      severityLevel: 'अत्यंत गंभीर (Critical Emergency)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'पत्तियों की ऊपरी सतह पर समानांतर कतारों में पीले रंग की धारियां बनती हैं जिन पर हल्दी जैसा पीला चूर्ण (पस्ट्यूल्स) निकलता है। हाथ लगाने पर उंगलियों पर पीला पाउडर लग जाता है।',
      favorableConditions: '10-15°C न्यूनतम तापमान, सुबह का कोहरा, बादल छाए रहना और ओस की बूंदें।',
      organicManagement: '1. लक्षण दिखते ही रोगग्रस्त पौधों को पॉलिथीन में लपेटकर खेत से दूर नष्ट करें।\n2. अधिक नाइट्रोजन (यूरिया) का प्रयोग रोकें, क्योंकि यूरिया रोग को तेजी से भड़काता है।',
      chemicalManagement: 'लक्षण दिखते ही तत्काल छिड़काव (CIBRC अधिकृत):\n- प्रोपिकोनाजोल 25% EC (टिल्ट) @ 200 मिली प्रति एकड़ 200 लीटर पानी में, अथवा\n- टेबुकोनाजोल 25.9% EC @ 200 मिली प्रति एकड़ 200 लीटर पानी में। रोग जारी रहने पर 15 दिन बाद दोबारा छिड़कें।',
      preventionTips: 'पीला रतुआ रोधी किस्में लगाएं जैसे HD-3086, DBW-187, DBW-303, GW-322। अति-संवेदनशील किस्मों से बचें।',
      officialSource: 'ICAR-IIWBR करनाल गेहूं चेतावनी बुलेटिन'
    },
    {
      id: 'wheat-brown-rust',
      cropId: 'wheat',
      nameHi: 'भूरा रतुआ (Brown / Leaf Rust)',
      nameEn: 'Leaf Rust (Puccinia triticina)',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'पत्तियों पर बिना किसी निश्चित कतार के बिखरे हुए गोल-अंडाकार भूरे या नारंगी रंग के फफोले बनते हैं। पीली धारियां नहीं होतीं।',
      favorableConditions: '20-25°C तापमान और उच्च आर्द्रता (विशेषकर फरवरी-मार्च के महीने में म.प्र. में)।',
      organicManagement: '1. पोटाश का उचित संतुलन बनाए रखें जिससे पौधे की रोग प्रतिरोधक क्षमता बढ़े।',
      chemicalManagement: 'प्रोपिकोनाजोल 25% EC @ 200 मिली प्रति एकड़ 200 लीटर पानी में घोलकर छिड़काव करें।',
      preventionTips: 'समय पर बुवाई (1-25 नवंबर) करें। पछेती बुवाई में भूरा रतुआ का प्रकोप अधिक होता है।',
      officialSource: 'ICAR-IIWBR करनाल एवं JNKVV'
    },
    {
      id: 'wheat-powdery-mildew',
      cropId: 'wheat',
      nameHi: 'चूर्णिल आसिता (Powdery Mildew)',
      nameEn: 'Powdery Mildew (Blumeria graminis f. sp. tritici)',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'मध्यम (Moderate)',
      badgeColor: 'bg-orange-100 text-orange-900 border-orange-300',
      symptoms: 'पत्तियों, तने और बालियों पर सफेद रुई जैसा चूर्णदार कवक जाल दिखाई देता है। बाद में यह चूर्ण भूरा या मटमैला हो जाता है और पत्तियां पीली पड़कर सूखने लगती हैं।',
      favorableConditions: 'ठंडा व शुष्क मौसम, छायादार स्थान और खेत में अत्यधिक सघन पौधे।',
      organicManagement: 'घुलनशील गंधक (Wettable Sulphur 80% WP @ 2-3 ग्राम/लीटर पानी) का छिड़काव करें।',
      chemicalManagement: 'प्रोपिकोनाजोल 25% EC @ 200 मिली प्रति एकड़, अथवा हेक्साकोनाजोल 5% SC @ 250 मिली प्रति एकड़।',
      preventionTips: 'पौधों के बीच उचित दूरी रखें ताकि खेत में हवा और धूप का आवागमन सुचारू रहे।',
      officialSource: 'JNKVV जबलपुर गेहूं रोग प्रबंधन'
    },
    {
      id: 'wheat-healthy',
      cropId: 'wheat',
      nameHi: 'स्वस्थ गेहूं फसल (Healthy Crop)',
      nameEn: 'Healthy Wheat Foliage',
      pathogenType: 'कोई रोग नहीं (None)',
      severityLevel: 'सुरक्षित (Normal)',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      symptoms: 'पत्तियां एकसमान हरी, मजबूत और सीधी हैं। किसी प्रकार का पीला, भूरा चूर्ण या धब्बा नहीं है।',
      favorableConditions: 'सामान्य रबी मौसम।',
      organicManagement: 'अवस्था अनुसार (CRI, टिलरिंग) समय पर सिंचाई जारी रखें।',
      chemicalManagement: 'किसी कीटनाशक या कवकनाशक की आवश्यकता नहीं है।',
      preventionTips: 'सप्ताह में दो बार खेत के भीतरी हिस्सों का निरीक्षण करें।',
      officialSource: 'ICAR-IIWBR'
    }
  ],

  // ==========================================
  // 3. चना (Gram / Chickpea)
  // ==========================================
  gram: [
    {
      id: 'gram-fusarium-wilt',
      cropId: 'gram',
      nameHi: 'चना उकठा रोग (Fusarium Wilt)',
      nameEn: 'Fusarium Wilt (Fusarium oxysporum f. sp. ciceris)',
      pathogenType: 'मृदा जनित कवक (Soil-borne Fungus)',
      severityLevel: 'अत्यंत गंभीर (High Risk)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'पौधा बिना पीला पड़े अचानक ऊपर से नीचे की ओर मुरझाने लगता है और 2-3 दिन में पूरा सूख जाता है। जड़ को लंबाई में चीरने पर अंदर की संवहनी नलियां (Xylem) काली या गहरे भूरे रंग की दिखती हैं।',
      favorableConditions: '25-30°C मृदा तापमान और बुवाई के बाद भारी सिंचाई या जलभराव।',
      organicManagement: '1. बुवाई से पूर्व बीजोपचार ट्राइकोडर्मा विरिडी या हरजिएनम @ 10 ग्राम प्रति किग्रा बीज से अनिवार्य रूप से करें।\n2. 50 किग्रा अच्छी सड़ी गोबर की खाद में 2 किग्रा ट्राइकोडर्मा मिलाकर प्रति एकड़ बुवाई पूर्व मिट्टी में मिलाएं।',
      chemicalManagement: 'खड़े खेत में इस रोग का कोई रासायनिक स्प्रे असरदार नहीं होता। बीजोपचार ही एकमात्र वैज्ञानिक उपाय है:\n- कार्बेन्डाजिम 12% + मैंकोजेब 63% WP (साफ) @ 2 ग्राम प्रति किग्रा बीज।',
      preventionTips: 'उकठा प्रतिरोधी किस्में लगाएं जैसे JG-11, JG-16, RVG-202, जाकी-9218। चने की फसल में फूल आने के समय कभी भी सिंचाई न करें।',
      officialSource: 'JNKVV जबलपुर एवं RVSKVV ग्वालियर दलहन बुलेटिन'
    },
    {
      id: 'gram-root-rot',
      cropId: 'gram',
      nameHi: 'कॉलर रॉट / जड़ गलन (Collar / Root Rot)',
      nameEn: 'Collar Rot (Sclerotium rolfsii / Rhizoctonia)',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'जमीन की सतह के पास तने का भाग (कॉलर) काला पड़कर सड़ जाता है। पौधे को खींचने पर वह जमीन की सतह से आसानी से टूटकर हाथ में आ जाता है। कॉलर पर सफेद कवक का जाल और सरसों के दाने जैसे गोल पिंड (स्क्लेरोशिया) दिखते हैं।',
      favorableConditions: 'खेत में कच्चे गोबर की खाद का प्रयोग, जलभराव और भारी मिट्टी में नमी।',
      organicManagement: 'खेत में केवल पूरी तरह सड़ी हुई गोबर की खाद ही डालें। कच्चा गोबर कभी न डालें।',
      chemicalManagement: 'लक्षण दिखने पर पौधों की जड़ों के पास ड्रेंचिंग करें:\n- कार्बेन्डाजिम 50% WP @ 2 ग्राम/लीटर पानी घोलकर जड़ों के पास डालें।',
      preventionTips: 'खेत में गहरी ग्रीष्मकालीन जुताई करें। बीजोपचार ट्राइकोडर्मा से करें।',
      officialSource: 'JNKVV जबलपुर'
    },
    {
      id: 'gram-pod-borer',
      cropId: 'gram',
      nameHi: 'चना फली छेदक इल्ली (Gram Pod Borer)',
      nameEn: 'Helicoverpa armigera',
      pathogenType: 'हानिकारक कीट (Insect Pest)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'हरी या भूरी इल्ली चने की पत्तियों व कलियों को खाती है। फली बनने पर फली में गोल छेद करके अपना आधा शरीर अंदर डालकर दाने खा जाती है।',
      favorableConditions: 'फूल आने और फली बनने के समय बादलों वाला गर्म मौसम।',
      organicManagement: '1. खेत में 5-6 फेरोमोन ट्रैप (Helilure) प्रति एकड़ लगाएं।\n2. पक्षी बैठने हेतु अंग्रेजी के T आकार के 15-20 खूंटे प्रति एकड़ लगाएं।\n3. नीम तेल 10,000 PPM @ 2-3 मिली/लीटर पानी में घोलकर छिड़कें।',
      chemicalManagement: 'ईटीएल (1 इल्ली प्रति पौधा) पार होने पर (CIBRC अधिकृत):\n- इमामेक्टिन बेंजोएट 5% SG @ 80-100 ग्राम प्रति एकड़ 200 लीटर पानी में, अथवा\n- क्लोरेंट्रानिलीप्रोल 18.5% SC (कोराजन) @ 60 मिली प्रति एकड़ 200 लीटर पानी में।',
      preventionTips: 'चने के साथ सरसों या धनिया की अंतःवर्तीय खेती करें।',
      officialSource: 'JNKVV जबलपुर एवं CIBRC'
    },
    {
      id: 'gram-healthy',
      cropId: 'gram',
      nameHi: 'स्वस्थ चना फसल (Healthy Crop)',
      nameEn: 'Healthy Chickpea Crop',
      pathogenType: 'कोई रोग नहीं (None)',
      severityLevel: 'सुरक्षित (Normal)',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      symptoms: 'पौधा हरा-भरा, पत्तियां मजबूत, शाखाएं स्वस्थ और जड़ें मजबूत हैं। कोई सड़न या छेद नहीं है।',
      favorableConditions: 'सामान्य रबी मौसम।',
      organicManagement: 'जल प्रबंधन का ध्यान रखें (अधिक पानी से बचें)।',
      chemicalManagement: 'दवा की आवश्यकता नहीं।',
      preventionTips: 'खेत की नियमित निगरानी रखें।',
      officialSource: 'JNKVV जबलपुर'
    }
  ],

  // ==========================================
  // 4. धान / चावल (Rice / Paddy)
  // ==========================================
  rice: [
    {
      id: 'rice-blast',
      cropId: 'rice',
      nameHi: 'धान का ब्लास्ट / झोंका रोग (Rice Blast)',
      nameEn: 'Rice Blast (Magnaporthe oryzae / Pyricularia oryzae)',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'अत्यंत गंभीर (High Risk)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'पत्तियों पर आंख या नाव के आकार (Spindle-shaped) के धब्बे बनते हैं, जिनका केंद्र राख जैसा भूरा और किनारे लाल-कतई होते हैं। बाद में गर्दन पर संक्रमण (Neck Blast) होने से बालियां टूटकर लटक जाती हैं और दाने नहीं भरते।',
      favorableConditions: 'रात का तापमान 20-24°C, 90% से अधिक आर्द्रता, ओस और अत्यधिक यूरिया का उपयोग।',
      organicManagement: '1. संतुलित उर्वरक डालें, यूरिया की मात्रा कम करें और पोटाश बढ़ाएं।\n2. स्यूडोमोनास फ्लोरेसेंस (Pseudomonas fluorescens @ 5 ग्राम/लीटर) का छिड़काव करें।',
      chemicalManagement: 'लक्षण दिखने पर तत्काल छिड़काव (CIBRC अधिकृत):\n- ट्राईसाइक्लाजोल 75% WP @ 120-150 ग्राम प्रति एकड़ 200 लीटर पानी में, अथवा\n- आइसोप्रोपियोलेन 40% EC @ 300 मिली प्रति एकड़।',
      preventionTips: 'बीजोपचार ट्राइसाइक्लाजोल @ 2 ग्राम/किग्रा बीज से करें। प्रतिरोधी किस्में लगाएं।',
      officialSource: 'ICAR-NRRI कटक एवं JNKVV चावल अनुसंधान केंद्र'
    },
    {
      id: 'rice-sheath-blight',
      cropId: 'rice',
      nameHi: 'पर्णच्छद झुलसा / शीथ ब्लाइट (Sheath Blight)',
      nameEn: 'Sheath Blight (Rhizoctonia solani)',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'पानी की सतह के ठीक ऊपर तने के आवरण (पर्णच्छद) पर हरे-भूरे रंग के सर्पाकार या अंडाकार धब्बे बनते हैं। धब्बे ऊपर की ओर बढ़ते हैं और पत्तियां झुलस जाती हैं।',
      favorableConditions: '28-32°C तापमान, 85% से अधिक आर्द्रता और खेत में घने कल्ले।',
      organicManagement: 'खेत से अतिरिक्त पानी निकालें और धूप लगने दें। ट्राइकोडर्मा का छिड़काव करें।',
      chemicalManagement: 'हेक्साकोनाजोल 5% SC @ 400 मिली प्रति एकड़, अथवा वैलिडामाइसिन 3% L @ 400 मिली प्रति एकड़ 200 लीटर पानी में छिड़कें।',
      preventionTips: 'मेड़ों पर खरपतवार न पनपने दें। अत्यधिक यूरिया से बचें।',
      officialSource: 'ICAR-NRRI'
    },
    {
      id: 'rice-healthy',
      cropId: 'rice',
      nameHi: 'स्वस्थ धान फसल (Healthy Crop)',
      nameEn: 'Healthy Rice Crop',
      pathogenType: 'कोई रोग नहीं (None)',
      severityLevel: 'सुरक्षित (Normal)',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      symptoms: 'पत्तियां हरी, तने मजबूत और स्वस्थ कल्ले मौजूद हैं। कोई झुलसा या धब्बे नहीं हैं।',
      favorableConditions: 'सामान्य खरीफ धान मौसम।',
      organicManagement: 'उचित जलस्तर बनाए रखें।',
      chemicalManagement: 'दवा की आवश्यकता नहीं।',
      preventionTips: 'नियमित निगरानी जारी रखें।',
      officialSource: 'ICAR-NRRI'
    }
  ],

  // ==========================================
  // 5. मक्का (Maize)
  // ==========================================
  maize: [
    {
      id: 'maize-fall-armyworm',
      cropId: 'maize',
      nameHi: 'फॉल आर्मीवर्म कीट (Fall Armyworm)',
      nameEn: 'Spodoptera frugiperda',
      pathogenType: 'विनाशकारी कीट (Invasive Pest)',
      severityLevel: 'अत्यंत गंभीर (High Risk)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'मक्के के पोंगे (Whorl) की पत्तियों में बड़े अनियमित छेद और कटी हुई पत्तियां दिखाई देती हैं। पोंगे के अंदर बुरादे जैसा कीट मल (Frass) भरा मिलता है। इल्ली के सिर पर उलटा Y आकार का निशान होता है।',
      favorableConditions: 'उष्ण एवं आर्द्र मौसम, मक्के की प्रारंभिक वृद्धि अवस्था (15-40 दिन)।',
      organicManagement: '1. पोंगे के अंदर बारीक सूखी रेत या राख और चूने का मिश्रण (9:1) डालें।\n2. फेरोमोन ट्रैप @ 5 प्रति एकड़ लगाएं।\n3. बैसिलस थुरिनजिएंसिस (Bt @ 2 ग्राम/लीटर) या मेटाराइजियम का छिड़काव करें।',
      chemicalManagement: 'कीट का प्रकोप दिखने पर नोजल को सीधे पोंगे की ओर रखकर छिड़काव करें (CIBRC अधिकृत):\n- क्लोरेंट्रानिलीप्रोल 18.5% SC @ 80 मिली प्रति एकड़ 200 लीटर पानी में, अथवा\n- स्पाइनोटोरम 11.7% SC @ 100 मिली प्रति एकड़।',
      preventionTips: 'मक्के की बुवाई एक साथ पूरे क्षेत्र में करें। खेतों के चारों ओर नेपियर घास की ट्रैप क्रॉप लगाएं।',
      officialSource: 'ICAR-IIMR लुधियाना एवं म.प्र. कृषि विभाग एडवाइजरी'
    },
    {
      id: 'maize-turcicum-blight',
      cropId: 'maize',
      nameHi: 'टरसिकम लीफ ब्लाइट / झुलसा (Turcicum Leaf Blight)',
      nameEn: 'Turcicum Leaf Blight (Exserohilum turcicum)',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'निचली पत्तियों पर लंबे, अंडाकार या नाव के आकार के बड़े भूरे-धूसर रंग के धब्बे बनते हैं (लंबाई 2.5 से 15 सेमी)। रोग बढ़ने पर पूरी पत्तियां सूख जाती हैं जैसे आग से झुलस गई हों।',
      favorableConditions: '18-27°C तापमान, लगातार ओस और भारी बारिश के बाद नमी।',
      organicManagement: 'रोगग्रस्त निचली पत्तियों को तोड़कर नष्ट करें। ट्राइकोडर्मा का छिड़काव करें।',
      chemicalManagement: 'मैंकोजेब 75% WP @ 500 ग्राम प्रति एकड़, अथवा एजोक्सीस्ट्रोबिन 18.2% + डिफेनोकोनाजोल 11.4% SC @ 200 मिली प्रति एकड़ 200 लीटर पानी में छिड़कें।',
      preventionTips: 'प्रतिरोधी संकर किस्में लगाएं। फसल अवशेषों को खेत से बाहर निकालें।',
      officialSource: 'ICAR-IIMR'
    },
    {
      id: 'maize-common-rust',
      cropId: 'maize',
      nameHi: 'मक्का का सामान्य रतुआ (Common Rust)',
      nameEn: 'Common Rust (Puccinia sorghi)',
      pathogenType: 'कवक / फफूंद (Fungus)',
      severityLevel: 'मध्यम से गंभीर (Moderate to High)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'पत्तियों की दोनों सतहों पर गोल से अंडाकार उभरे हुए भूरे-लाल रंग के फफोले (पस्ट्यूल्स) बनते हैं। छूने पर हाथ में भूरा-लाल चूर्ण लग जाता है। गंभीर प्रकोप में पत्तियां समय से पहले पीली पड़कर सूख जाती हैं।',
      favorableConditions: '16-25°C ठंडा से मध्यम तापमान और 95% से अधिक हवा में नमी या लगातार ओस।',
      organicManagement: '1. रोग के प्रारंभिक लक्षण दिखने पर नीम तेल (10,000 PPM @ 2-3 मिली/लीटर पानी) का छिड़काव करें।\n2. खेत में संतुलित पोषण दें, अत्यधिक नाइट्रोजन खाद न डालें।',
      chemicalManagement: 'फफूंदनाशक छिड़काव (CIBRC अधिकृत):\n- मैंकोजेब 75% WP @ 500 ग्राम प्रति एकड़ 200 लीटर पानी में, अथवा\n- एजोक्सीस्ट्रोबिन 18.2% + डिफेनोकोनाजोल 11.4% SC @ 200 मिली प्रति एकड़ 200 लीटर पानी में।',
      preventionTips: 'रोगरोधी संकर किस्में लगाएं। फसल अवशेषों को नष्ट करें तथा समय पर बुवाई करें।',
      officialSource: 'ICAR-IIMR (भारतीय मक्का अनुसंधान संस्थान) एवं RVSKVV कृषि कॉलेज, छिंदवाड़ा (म.प्र.)'
    },
    {
      id: 'maize-healthy',
      cropId: 'maize',
      nameHi: 'स्वस्थ मक्का फसल (Healthy Crop)',
      nameEn: 'Healthy Maize Crop',
      pathogenType: 'कोई रोग नहीं (None)',
      severityLevel: 'सुरक्षित (Normal)',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      symptoms: 'पत्तियां चौड़ी, गहरी हरी और पोंगा पूरी तरह साफ है। कोई छेद या कवक धब्बा नहीं है।',
      favorableConditions: 'अनुकूल खरीफ/रबी मौसम।',
      organicManagement: 'संतुलित खाद एवं समय पर सिंचाई प्रबंधन रखें।',
      chemicalManagement: 'दवा की आवश्यकता नहीं।',
      preventionTips: 'नियमित पोंगा निरीक्षण जारी रखें।',
      officialSource: 'ICAR-IIMR'
    }
  ],

  // ==========================================
  // 6. प्याज (Onion)
  // ==========================================
  onion: [
    {
      id: 'onion-purple-blotch',
      cropId: 'onion',
      nameHi: 'बैंगनी धब्बा रोग (Purple Blotch)',
      nameEn: 'Purple Blotch (Alternaria porri)',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'अत्यंत गंभीर (High Risk)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'पत्तियों पर छोटे, पानी में भीगे जैसे धब्बे बनते हैं जो बाद में बड़े होकर केंद्र में बैंगनी/जामुनी रंग के हो जाते हैं। धब्बों के किनारे पीले पड़ जाते हैं। बाद में पत्तियां बीच से टूटकर गिर जाती हैं।',
      favorableConditions: '21-30°C तापमान, 80-90% सापेक्ष आर्द्रता और थ्रिप्स कीट द्वारा पत्तियों को खरोंचना।',
      organicManagement: '1. नीम तेल (10,000 PPM @ 2 मिली/लीटर) + स्टीकर मिलाकर छिड़कें।\n2. पौधों के बीच उचित दूरी रखें और जलभराव से बचें।',
      chemicalManagement: 'लक्षण दिखने पर चिपकने वाले पदार्थ (स्टीकर/स्प्रेडर) के साथ छिड़कें (CIBRC अधिकृत):\n- मैंकोजेब 75% WP @ 600 ग्राम प्रति एकड़ (2.5-3 ग्राम/लीटर), अथवा\n- टेबुकोनाजोल 25.9% EC @ 250 मिली प्रति एकड़ 200 लीटर पानी में।',
      preventionTips: 'कंदों की रोपाई से पहले फफूंदनाशक घोल में डुबोएं। रोगग्रस्त फसल अवशेषों को नष्ट करें।',
      officialSource: 'ICAR-DOGR पुणे एवं म.प्र. उद्यानिकी विभाग'
    },
    {
      id: 'onion-thrips',
      cropId: 'onion',
      nameHi: 'प्याज का थ्रिप्स / मरोड़िया कीट (Onion Thrips)',
      nameEn: 'Thrips tabaci',
      pathogenType: 'रस चूसक कीट (Insect Pest)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'पत्तियों की अक्ष (आधार) में छुपे पीले-भूरे बारीक कीड़े पत्तियों की सतह खुरचकर रस चूसते हैं। पत्तियों पर सफेद या चांदी जैसी चमकती धारियां बन जाती हैं और पत्तियां मुड़कर सूख जाती हैं।',
      favorableConditions: 'शुष्क व गर्म मौसम, कम वर्षा और लंबे समय तक सिंचाई न होना।',
      organicManagement: '1. नीले या पीले चिपचिपे कार्ड (Sticky Traps) प्रति एकड़ 15-20 लगाएं।\n2. वर्टिसिलियम लेकेनाई (जैविक कवक @ 5 ग्राम/लीटर) का छिड़काव करें।',
      chemicalManagement: 'आर्थिक क्षति स्तर पार होने पर (CIBRC अधिकृत):\n- फिप्रोनिल 5% SC @ 300 मिली प्रति एकड़, अथवा\n- स्पिनोसैड 45% SC @ 60 मिली प्रति एकड़ 200 लीटर पानी में स्टीकर के साथ छिड़कें।',
      preventionTips: 'खेत में स्प्रिंकलर (फव्वारा) सिंचाई से थ्रिप्स की संख्या धुल जाती है और कम होती है।',
      officialSource: 'ICAR-DOGR'
    },
    {
      id: 'onion-healthy',
      cropId: 'onion',
      nameHi: 'स्वस्थ प्याज फसल (Healthy Crop)',
      nameEn: 'Healthy Onion Crop',
      pathogenType: 'कोई रोग नहीं (None)',
      severityLevel: 'सुरक्षित (Normal)',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      symptoms: 'पत्तियां सीधी, बेलनाकार, गहरी हरी और चमकदार हैं। कोई बैंगनी धब्बा या सफेद धारियां नहीं हैं।',
      favorableConditions: 'सामान्य रबी/खरीफ प्याज मौसम।',
      organicManagement: 'नियमित निराई-गुड़ाई एवं संतुलित उर्वरक प्रबंधन।',
      chemicalManagement: 'दवा की आवश्यकता नहीं।',
      preventionTips: 'पत्तियों के आधार की नियमित जांच करें।',
      officialSource: 'ICAR-DOGR'
    }
  ],

  // ==========================================
  // 7. लहसुन (Garlic)
  // ==========================================
  garlic: [
    {
      id: 'garlic-purple-blotch',
      cropId: 'garlic',
      nameHi: 'लहसुन का बैंगनी धब्बा रोग (Purple Blotch / Stemphylium)',
      nameEn: 'Purple Blotch & Stemphylium Blight',
      pathogenType: 'कवक (Fungus)',
      severityLevel: 'अत्यंत गंभीर (High Risk)',
      badgeColor: 'bg-red-100 text-red-900 border-red-300',
      symptoms: 'लहसुन की पत्तियों की नोक से पीलापन शुरू होता है और बीच में बैंगनी-भूरे लंबे धब्बे बनते हैं। पत्तियां ऊपर से नीचे की ओर सूखने लगती हैं, जिससे लहसुन की गांठ (कंद) का विकास रुक जाता है और कंद छोटे रह जाते हैं।',
      favorableConditions: 'दिसंबर-फरवरी में मालवा-निमाड़ में बादल छाए रहना, कोहरा और 20-25°C तापमान।',
      organicManagement: '1. खट्टी छाछ (5 लीटर) + हींग (50 ग्राम) को 100 लीटर पानी में मिलाकर प्रारंभिक अवस्था में छिड़कें।\n2. फसल में जलभराव बिल्कुल न होने दें।',
      chemicalManagement: 'लक्षण दिखने पर चिपकने वाले पदार्थ (सर्फेक्टेंट) के साथ छिड़कें (CIBRC अधिकृत):\n- कार्बेन्डाजिम 12% + मैंकोजेब 63% WP @ 500 ग्राम प्रति एकड़ 200 लीटर पानी में, अथवा\n- एजोक्सीस्ट्रोबिन 23% SC @ 200 मिली प्रति एकड़।',
      preventionTips: 'लहसुन की कलियों (Cloves) की बुवाई से पूर्व ट्राइकोडर्मा @ 10 ग्राम/किग्रा या कार्बेन्डाजिम @ 2 ग्राम/किग्रा से उपचारित करें। मंदसौर व नीमच की रियावन जैसी प्रमाणित किस्में लगाएं।',
      officialSource: 'ICAR-DOGR एवं उद्यानिकी कॉलेज, मंदसौर (म.प्र.)'
    },
    {
      id: 'garlic-white-rot',
      cropId: 'garlic',
      nameHi: 'लहसुन का सफेद सड़न रोग (White Rot)',
      nameEn: 'White Rot (Sclerotium cepivorum)',
      pathogenType: 'मृदा जनित कवक (Soil-borne Fungus)',
      severityLevel: 'गंभीर (High Risk)',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      symptoms: 'पत्तियां नीचे से पीली पड़कर सूखती हैं। पौधे को उखाड़ने पर भूमिगत कंद और जड़ों पर रुई जैसा घना सफेद कवक जाल और राई के दाने जैसे काले कवक पिंड चिपके दिखाई देते हैं। कंद पूरी तरह सड़ जाता है।',
      favorableConditions: '10-20°C ठंडा मृदा तापमान और अधिक नमी।',
      organicManagement: '1. रोगग्रस्त पौधों को मिट्टी सहित सावधानीपूर्वक बाहर निकालकर जलाएं।\n2. गर्मी में खेत की गहरी जुताई करके जमीन को तपने दें (मृदा सौरीकरण)।',
      chemicalManagement: 'खड़े खेत में स्प्रे प्रभावी नहीं होता। बुवाई पूर्व कली उपचार अनिवार्य है:\n- टेबुकोनाजोल 2% DS @ 1.5 ग्राम प्रति किग्रा कली उपचार।',
      preventionTips: 'जिस खेत में सफेद सड़न आई हो उसमें 3-4 वर्षों तक लहसुन या प्याज न लगाएं (लंबा फसल चक्र अपनाएं)।',
      officialSource: 'ICAR-DOGR'
    },
    {
      id: 'garlic-healthy',
      cropId: 'garlic',
      nameHi: 'स्वस्थ लहसुन फसल (Healthy Crop)',
      nameEn: 'Healthy Garlic Crop',
      pathogenType: 'कोई रोग नहीं (None)',
      severityLevel: 'सुरक्षित (Normal)',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      symptoms: 'पत्तियां स्वस्थ, हरी, कड़ी और सीधी खड़ी हैं। नोक पर कोई पीलापन या बैंगनी धब्बे नहीं हैं। कंद का विकास सुचारू है।',
      favorableConditions: 'सामान्य रबी मसाला मौसम।',
      organicManagement: 'हल्की और नियमित सिंचाई बनाए रखें।',
      chemicalManagement: 'दवा की आवश्यकता नहीं।',
      preventionTips: 'नियमित निगरानी रखें।',
      officialSource: 'ICAR-DOGR'
    }
  ]
};
