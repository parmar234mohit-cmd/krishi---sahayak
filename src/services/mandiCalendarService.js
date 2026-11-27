/**
 * Mandi Calendar & Operational Status Service
 * Detects Sundays, national holidays, and MP state agricultural holidays.
 * Accurately distinguishes between:
 * 1. Sunday weekly closure
 * 2. Public / agricultural holidays
 * 3. Normal working days with no trade/arrival reported yet
 */

// Common Gazetted and Agricultural Market Holidays in India & Madhya Pradesh
const MP_HOLIDAYS = {
  '01-26': 'गणतंत्र दिवस (राष्ट्रीय अवकाश)',
  '03-08': 'महाशिवरात्रि',
  '03-25': 'होली (धुलेंडी)',
  '04-11': 'ईद-उल-फितर',
  '04-14': 'डॉ. भीमराव अम्बेडकर जयंती',
  '04-17': 'रामनवमी',
  '04-21': 'महावीर जयंती',
  '05-23': 'बुद्ध पूर्णिमा',
  '06-17': 'ईद-उल-जुहा (बकरीद)',
  '07-17': 'मोहर्रम',
  '08-15': 'स्वतंत्रता दिवस (राष्ट्रीय अवकाश)',
  '08-19': 'रक्षाबंधन',
  '08-26': 'श्री कृष्ण जन्माष्टमी',
  '09-16': 'मिलाद-उन-नबी',
  '10-02': 'महात्मा गांधी जयंती (राष्ट्रीय अवकाश)',
  '10-12': 'दशहरा (विजयादशमी)',
  '10-31': 'दीपावली (लक्ष्मी पूजन)',
  '11-01': 'मध्य प्रदेश स्थापना दिवस / गोवर्धन पूजा',
  '11-02': 'भाई दूज',
  '11-15': 'गुरु नानक जयंती / बिरसा मुंडा जयंती',
  '12-25': 'क्रिसमस'
};

const HINDI_DAY_NAMES = [
  'रविवार',
  'सोमवार',
  'मंगलवार',
  'बुधवार',
  'गुरुवार',
  'शुक्रवार',
  'शनिवार'
];

/**
 * Returns IST Date details and market operation status
 * @param {Date|string} [targetDate] - Optional date to check (defaults to current time)
 */
export function getMandiCalendarInfo(targetDate = new Date()) {
  const d = typeof targetDate === 'string' ? new Date(targetDate) : (targetDate || new Date());
  
  // Format into Asia/Kolkata
  const istFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  
  // e.g. "2026-11-23"
  const istDateParts = istFormatter.format(d).split('-');
  const year = parseInt(istDateParts[0], 10);
  const month = istDateParts[1];
  const day = istDateParts[2];
  
  // Construct date in IST
  const istDateObj = new Date(`${year}-${month}-${day}T12:00:00+05:30`);
  const dayOfWeek = istDateObj.getDay(); // 0 = Sunday
  const isSunday = dayOfWeek === 0;

  const mmDdKey = `${month}-${day}`;
  const holidayName = MP_HOLIDAYS[mmDdKey] || null;
  const isHoliday = Boolean(holidayName);

  const istFormatted = `${day}/${month}/${year}`;
  const istTimeFormatted = d.toLocaleTimeString('hi-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  return {
    year,
    month,
    day,
    dayOfWeek,
    dayNameHi: HINDI_DAY_NAMES[dayOfWeek],
    isSunday,
    isHoliday,
    holidayName,
    formattedDate: istFormatted,
    formattedTimeIST: istTimeFormatted,
    fullTimestampIST: `${istFormatted}, ${istTimeFormatted} IST`
  };
}

/**
 * Returns the exact Hindi notice when a mandi has no arrivals / records
 * Distinguishes between:
 * - Sunday weekly closure
 * - Public / Gazetted holiday closure
 * - Regular working day with pending report or no trade
 */
export function getEmptyMandiNotice({ isSunday, isHoliday, holidayName, mandiName = '' } = {}) {
  // If calendar info is not provided, detect automatically
  if (typeof isSunday === 'undefined') {
    const info = getMandiCalendarInfo();
    isSunday = info.isSunday;
    isHoliday = info.isHoliday;
    holidayName = info.holidayName;
  }

  let statusType = 'NO_RECORDS'; // 'SUNDAY_CLOSED' | 'HOLIDAY_CLOSED' | 'NO_RECORDS'
  let primaryMessage = '';
  let subNotice = '';
  let badgeText = '';

  if (isSunday) {
    statusType = 'SUNDAY_CLOSED';
    primaryMessage = 'आज इस मंडी में आवक या नीलामी दर्ज नहीं हुई है। रविवार या स्थानीय अवकाश के कारण मंडी बंद हो सकती है।';
    subNotice = 'आज रविवार का साप्ताहिक अवकाश है। अधिकांश कृषि उपज मंडियों (APMC) में रविवार को नीलामी स्थगित रहती है।';
    badgeText = 'रविवार साप्ताहिक अवकाश';
  } else if (isHoliday) {
    statusType = 'HOLIDAY_CLOSED';
    primaryMessage = `आज इस मंडी में आवक या नीलामी दर्ज नहीं हुई है। ${holidayName} के कारण मंडी बंद हो सकती है।`;
    subNotice = `आज ${holidayName} का शासकीय अवकाश होने के कारण मंडी प्रांगण में नीलामी बंद रह सकती है।`;
    badgeText = holidayName;
  } else {
    statusType = 'NO_RECORDS';
    primaryMessage = 'आज इस मंडी में इस फसल/मंडी हेतु कोई आवक या नीलामी दर्ज नहीं हुई है।';
    subNotice = 'मंडी समिति सचिव द्वारा आज का दैनिक आवक/ई-चालान डेटा अभी तक AGMARKNET पोर्टल पर अपलोड नहीं किया गया है अथवा आज इस जिंस का व्यापार नहीं हुआ है।';
    badgeText = 'रिपोर्टिंग लंबित / व्यापार नहीं';
  }

  return {
    statusType,
    primaryMessage,
    subNotice,
    badgeText,
    isSunday,
    isHoliday,
    holidayName
  };
}
