const fs = require('fs');
const readline = require('readline');
const path = require('path');

// Official District Coordinates and Hindi Names for all 55 MP Districts
const DISTRICT_DATA = {
  "667": { name: "AGAR MALWA", nameHi: "आगर मालवा", lat: 23.7145, lon: 76.0125 },
  "639": { name: "ALIRAJPUR", nameHi: "अलीराजपुर", lat: 22.3045, lon: 74.3547 },
  "390": { name: "ANUPPUR", nameHi: "अनूपपुर", lat: 23.1042, lon: 81.6917 },
  "391": { name: "ASHOKNAGAR", nameHi: "अशोकनगर", lat: 24.5772, lon: 77.7275 },
  "392": { name: "BALAGHAT", nameHi: "बालाघाट", lat: 21.8129, lon: 80.1837 },
  "393": { name: "BARWANI", nameHi: "बड़वानी", lat: 22.0366, lon: 74.9030 },
  "394": { name: "BETUL", nameHi: "बैतूल", lat: 21.9014, lon: 77.9014 },
  "395": { name: "BHIND", nameHi: "भिंड", lat: 26.5645, lon: 78.7845 },
  "396": { name: "BHOPAL", nameHi: "भोपाल", lat: 23.2599, lon: 77.4126 },
  "397": { name: "BURHANPUR", nameHi: "बुरहानपुर", lat: 21.3142, lon: 76.2289 },
  "398": { name: "CHHATARPUR", nameHi: "छतरपुर", lat: 24.9164, lon: 79.5811 },
  "399": { name: "CHHINDWARA", nameHi: "छिंदवाड़ा", lat: 22.0574, lon: 78.9382 },
  "400": { name: "DAMOH", nameHi: "दमोह", lat: 23.8323, lon: 79.4422 },
  "401": { name: "DATIA", nameHi: "दतिया", lat: 25.6653, lon: 78.4609 },
  "402": { name: "DEWAS", nameHi: "देवास", lat: 22.9676, lon: 76.0534 },
  "403": { name: "DHAR", nameHi: "धार", lat: 22.5976, lon: 75.2974 },
  "404": { name: "DINDORI", nameHi: "डिंडौरी", lat: 22.9463, lon: 81.0805 },
  "405": { name: "EAST NIMAR", nameHi: "खंडवा (पूर्वी निमाड़)", lat: 21.8314, lon: 76.3498 },
  "406": { name: "GUNA", nameHi: "गुना", lat: 24.6324, lon: 77.3094 },
  "407": { name: "GWALIOR", nameHi: "ग्वालियर", lat: 26.2183, lon: 78.1828 },
  "408": { name: "HARDA", nameHi: "हरदा", lat: 22.3444, lon: 77.0950 },
  "409": { name: "HOSHANGABAD", nameHi: "नर्मदापुरम (होशंगाबाद)", lat: 22.7519, lon: 77.7289 },
  "410": { name: "INDORE", nameHi: "इंदौर", lat: 22.7196, lon: 75.8577 },
  "411": { name: "JABALPUR", nameHi: "जबलपुर", lat: 23.1815, lon: 79.9864 },
  "412": { name: "JHABUA", nameHi: "झाबुआ", lat: 22.7699, lon: 74.5959 },
  "413": { name: "KATNI", nameHi: "कटनी", lat: 23.8343, lon: 80.3957 },
  "414": { name: "KHARGONE", nameHi: "खरगोन (पश्चिमी निमाड़)", lat: 21.8257, lon: 75.6122 },
  "415": { name: "MANDLA", nameHi: "मंडला", lat: 22.5986, lon: 80.3714 },
  "416": { name: "MANDSAUR", nameHi: "मंदसौर", lat: 24.0722, lon: 75.0683 },
  "417": { name: "MORENA", nameHi: "मुरैना", lat: 26.4952, lon: 77.9940 },
  "418": { name: "NARSINGHPUR", nameHi: "नरसिंहपुर", lat: 22.9475, lon: 79.1970 },
  "419": { name: "NEEMUCH", nameHi: "नीमच", lat: 24.4716, lon: 74.8711 },
  "722": { name: "Niwari", nameHi: "निवाड़ी", lat: 25.3622, lon: 78.6389 },
  "420": { name: "PANNA", nameHi: "पन्ना", lat: 24.7208, lon: 80.1837 },
  "421": { name: "RAISEN", nameHi: "रायसेन", lat: 23.3315, lon: 77.7811 },
  "422": { name: "RAJGARH", nameHi: "राजगढ़", lat: 24.0084, lon: 76.7314 },
  "423": { name: "RATLAM", nameHi: "रतलाम", lat: 23.3315, lon: 75.0367 },
  "424": { name: "REWA", nameHi: "रीवा", lat: 24.5373, lon: 81.3042 },
  "425": { name: "SAGAR", nameHi: "सागर", lat: 23.8388, lon: 78.7378 },
  "426": { name: "SATNA", nameHi: "सतना", lat: 24.5802, lon: 80.8253 },
  "427": { name: "SEHORE", nameHi: "सीहोर", lat: 23.2049, lon: 77.0846 },
  "428": { name: "SEONI", nameHi: "सिवनी", lat: 22.0869, lon: 79.5435 },
  "429": { name: "SHAHDOL", nameHi: "शहडोल", lat: 23.2947, lon: 81.3534 },
  "430": { name: "SHAJAPUR", nameHi: "शाजापुर", lat: 23.4267, lon: 76.2777 },
  "431": { name: "SHEOPUR", nameHi: "श्योपुर", lat: 25.6669, lon: 76.6974 },
  "432": { name: "SHIVPURI", nameHi: "शिवपुरी", lat: 25.4320, lon: 77.6653 },
  "433": { name: "SIDHI", nameHi: "सीधी", lat: 24.4104, lon: 81.8824 },
  "638": { name: "SINGRAULI", nameHi: "सिंगरौली", lat: 24.1996, lon: 82.6645 },
  "434": { name: "TIKAMGARH", nameHi: "टीकमगढ़", lat: 24.7444, lon: 78.8311 },
  "435": { name: "UJJAIN", nameHi: "उज्जैन", lat: 23.1765, lon: 75.7885 },
  "436": { name: "UMARIA", nameHi: "उमरिया", lat: 23.5245, lon: 80.8364 },
  "437": { name: "VIDISHA", nameHi: "विदिशा", lat: 23.5251, lon: 77.8081 },
  "748": { name: "MAUGANJ", nameHi: "मऊगंज", lat: 24.6853, lon: 81.8687 },
  "749": { name: "PANDHURNA", nameHi: "पांढुरना", lat: 21.5985, lon: 78.5284 },
  "750": { name: "MAIHAR", nameHi: "मैहर", lat: 24.2691, lon: 80.7583 }
};

// Common Tehsil Hindi transliterations
const TEHSIL_HINDI_NAMES = {
  // Bhopal
  "Huzur": "हुजूर",
  "Berasia": "बैरसिया",
  "Kolar": "कोलार",
  // Sehore
  "Sehore": "सीहोर",
  "Ashta": "आष्टा",
  "Ichhawar": "इछावर",
  "Budhni": "बुधनी",
  "Nasrullaganj": "नसरुल्लागंज (भैरूंदा)",
  "Jawar": "जावर",
  "Rehti": "रेहटी",
  "Shyampur": "श्यामपुर",
  // Indore
  "Indore": "इंदौर",
  "Sanwer": "सांवेर",
  "Mhow": "महू (डॉ. अम्बेडकर नगर)",
  "Depalpur": "देपालपुर",
  "Hatod": "हातोद",
  "Bicholi Hapsi": "बिचोली हप्सी",
  "Kanadia": "कनाड़िया",
  "Khudel": "खुड़ैल",
  "Rau": "राऊ",
  "Juni Indore": "जूनी इंदौर",
  // Jabalpur
  "Jabalpur": "जबलपुर",
  "Sihora": "सिहोरा",
  "Patan": "पाटन",
  "Majholi": "मझौली",
  "Kundam": "कुंडम",
  "Shahpura": "शाहपुरा",
  "Panagar": "पनागर",
  "Adhartal": "अधारताल",
  "Gorakhpur": "गोरखपुर",
  "Ranjhi": "रांझी"
};

module.exports = { DISTRICT_DATA, TEHSIL_HINDI_NAMES };
console.log("Ready to generate complete MP dataset.");
