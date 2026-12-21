import React, { createContext, useContext, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { Globe, ChevronDown, Check } from 'lucide-react-native';

export type Language = 'en' | 'hi' | 'te';

export const translations = {
  en: {
    // Brand & Navigation
    appName: 'BloomMom',
    weekTrimester: 'Week 24 • Trimester 2',
    tabDashboard: 'Dashboard',
    tabReports: 'Reports',
    tabCalendar: 'Calendar',
    tabDiagnostics: 'Diagnostics',
    tabSettings: 'Settings',
    hiGreeting: 'Hi',
    usernamePlaceholder: 'Enter your name (e.g. Sophia R)',

    // Milestone Banner
    babySizeTitle: 'Your Baby is the Size of a Cantaloupe',
    babySizeSub: 'Week 24, Day 3 • 112 Days to Estimated Due Date',
    secondTri: '2nd Tri',

    // 3 Metric Cards
    calories: 'Calories',
    targetCal: 'Target: 2,350 kcal',
    water: 'Water',
    goalWater: 'Goal: 3.0 L',
    fetalKick: 'Fetal Kick',
    activeNormal: 'Active & Normal',

    // Fetus / Heart Development Card
    fetalGrowthSuper: 'Fetal Growth & Organ',
    digestiveDevTitle: 'Digestive Development',
    week24: 'Week 24',
    onTrack: 'On Track',
    aorta: 'Aorta',
    pulmonaryArteries: 'Pulmonary\narteries',
    inferiorVenaCava: 'Inferior\nvena cava',
    fetalHeartRate: 'Fetal Heart Rate',
    amnioticFluid: 'Amniotic Fluid',
    placentalFlow: 'Placental Flow',
    normal: 'Normal',

    // Micronutrients
    micronutrientsTitle: 'Essential Prenatal Micronutrients',
    micronutrientsSub: 'Targeted daily intake for neural & skeletal support',
    folateLabel: 'Folate / Folic Acid',
    ironLabel: 'Elemental Iron',
    calciumLabel: 'Calcium Intake',
    dhaLabel: 'DHA Omega-3',

    // Hydration Station
    hydrationTitle: 'Maternal Hydration Station',
    hydrationSub: 'Critical for amniotic volume & kidney clearance',
    addGlass: '+250 ml Glass',
    addBottle: '+500 ml Bottle',

    // Weekly Insights Bar Chart
    weeklyInsightsTitle: 'Weekly Compliance Insights',
    weeklyInsightsSub: '7-Day Prenatal Calorie & Water Consistency',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],

    // Nutrition Log & Manual Entry
    todaysNutrition: "Today's Prenatal Nutrition",
    mealsLoggedCount: 'meals logged today',
    manualBtn: 'Manual',
    scanBtn: 'Scan',
    scanMealFab: 'Scan Meal',
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    snack: 'Snack',

    // Modals & Profile
    profileTitle: "Mother's Profile & Details",
    profileSub: 'Gestational tracking & health parameters',
    pregnantStatus: '24 Weeks Pregnant (EDD: Mar 2027)',
    maternalVitals: 'Maternal & Gestational Vitals',
    currentWeight: 'Current Weight',
    prePregnancy: 'Pre-Pregnancy',
    bloodGroup: 'Blood Group',
    targetAllowance: 'Target Allowance',
    switchToAdmin: 'Switch to ASHA Worker Admin Portal',
    signOutSwitch: 'Sign Out / Switch Role',

    // Professional Settings Page
    settingsSubtitle: 'Manage account profile, body measurements, and clinical preferences',
    secAccountProfile: 'ACCOUNT & PROFILE',
    verifiedMaternalAccount: 'Verified Maternal Account',
    displayNameLabel: 'Display Name',
    secBodyVitals: 'BODY MEASUREMENTS & VITALS',
    currentWeightHint: 'Used to calibrate daily calorie goals',
    heightLabel: 'Height',
    heightHint: 'Used for gestational BMI tracking',
    gestationalWeekLabel: 'Gestational Week',
    calculatedBmi: 'Calculated BMI',
    gestationalGain: 'Gestational Gain',
    saveMeasurementsBtn: 'Save Profile & Measurements',
    allChangesSavedBtn: 'All Changes Saved',
    secLanguageRegion: 'LANGUAGE & ACCESSIBILITY',
    appDisplayLanguage: 'App Display Language',
    secRemindersPrivacy: 'REMINDERS & PRIVACY',
    hydrationRemindersTitle: 'Hydration Reminders',
    hydrationRemindersHint: 'Every 2 hours toward 3.0 L daily goal',
    ifaAlertsTitle: 'Iron & Folic Acid (IFA) Alerts',
    ifaAlertsHint: 'Daily evening supplement notification',
    ashaSyncTitle: 'ASHA Worker Vitals Sync',
    ashaSyncHint: 'Share weekly weight & nutrition with Ward ASHA',
    appLockTitle: 'App Lock Protection',
    appLockHint: 'Require device PIN/biometrics on open',
    secSupportSession: 'SUPPORT & SESSION',
    aboutGuidelinesTitle: 'About & Clinical Guidelines',

    // Scan / Manual Meal Modal
    reviewScannedMeal: 'Review & Edit Scanned Meal',
    logMealManually: 'Log Meal Manually',
    scanInaccurateHint: 'Scan inaccurate? Edit dish name, calories, or nutrients below',
    manualEntryHint: 'Enter your dish details and prenatal micronutrients',
    dishNameLabel: 'Dish Name *',
    portionLabel: 'Portion / Quantity',
    caloriesLabel: 'Calories (kcal) *',
    microOptionalLabel: 'Prenatal Micronutrients (Optional)',
    saveMealBtn: 'Save to Daily Nutrition Log',
    enterManuallyInstead: 'Enter Manually Instead',
    scanMealPortion: 'Scan Meal Portion',
    alignFoodPlate: 'Align food plate to log nutrition',

    // Auth Screen
    phoneVerification: 'Phone Verification',
    createAccount: 'Create Account',
    selectRoleSubtitle: 'Select your role and verify with your mobile number',
    motherRoleTitle: 'Mother / Parent',
    motherRoleDesc: 'Diet, hydration & baby',
    ashaRoleTitle: 'ASHA Worker',
    ashaRoleDesc: 'Admin weekly monitoring',
    signInOtp: 'Sign In with OTP',
    signUp: 'Sign Up',
    sendOtpBtn: 'Send Real-Time OTP',
    verifyOtpBtn: 'Verify OTP & Continue',
    verifyAshaBtn: 'Verify OTP & Open ASHA Admin',
    orContinueWith: 'OR CONTINUE WITH',

    // ASHA Admin Portal (Monochrome)
    ashaPortalTitle: 'ASHA Admin Portal',
    assignedMothers: 'Assigned Mothers',
    followUps: 'Follow-ups',
    searchPlaceholder: 'Search parent name, ID, or ward...',
    filterAll: 'All',
    filterNeedsFollowUp: 'Needs Follow-up',
    registeredParents: 'Registered Parents & Weekly Progress',
    callBtn: 'Call',
    remindBtn: 'Remind',
    weeklyLogsBtn: 'Weekly Logs',
    recordCheckupBtn: 'Record Weekly Checkup & Vitals',
    weeklyHistoryTitle: 'Weekly Monitoring History',
    weekRecord: 'Week Record',
    weight: 'Weight',
    bloodPressure: 'Blood Pressure',
    hemoglobin: 'Hemoglobin',
    avgIntake: 'Avg Intake',
    ashaNoteLabel: 'ASHA Coordination Note:',
    saveWeeklyRecord: 'Save Weekly Record',

    // Reports Screen
    reportsHeaderTitle: 'Clinical & Prenatal Reports',
    reportsHeaderSubtitle: 'Review, preview in-depth findings, or export verified diagnostic PDFs',
    previewReportBtn: 'Preview Report',
    downloadPdfBtn: 'Download PDF',
    shareBtn: 'Share',
    clinicalExecSummary: 'Clinical Executive Summary',
    keyBiomarkers: 'Key Clinical Biomarkers',
    detailedObservations: 'Detailed Diagnostic Observations',
    verifiedStatus: 'Verified',

    // Calendar Screen
    scheduleHistoryTitle: 'Schedule & History',
    scheduleHistorySub: 'Track daily prenatal logs & milestones',
    dailyIntakeVitality: 'Daily Intake & Vitality',
    healthScoreLabel: 'Health',
    mealsLoggedLabel: 'Meals Logged',
    daysTimelineTitle: "Day's Timeline & Reminders",
    addLogBtn: 'Add Log',
    noEventsLogged: 'No events logged for this date.',
    completedStatus: 'Completed',
    upcomingStatus: 'Upcoming',
    scheduleActivityTitle: 'Schedule Activity / Log',
  },

  hi: {
    // Brand & Navigation
    appName: 'ब्लूममॉम (BloomMom)',
    weekTrimester: 'सप्ताह 24 • दूसरी तिमाही',
    tabDashboard: 'डैशबोर्ड',
    tabReports: 'रिपोर्ट्स',
    tabCalendar: 'कैलेंडर',
    tabDiagnostics: 'जांच',
    tabSettings: 'सेटिंग्स',
    hiGreeting: 'नमस्ते',
    usernamePlaceholder: 'अपना नाम दर्ज करें (जैसे सोफिया)',

    // Milestone Banner
    babySizeTitle: 'आपके शिशु का आकार खरबूजे जितना है',
    babySizeSub: 'सप्ताह 24, दिन 3 • प्रसव की संभावित तिथि में 112 दिन शेष',
    secondTri: 'दूसरी तिमाही',

    // 3 Metric Cards
    calories: 'कैलोरी',
    targetCal: 'लक्ष्य: 2,350 kcal',
    water: 'पानी',
    goalWater: 'लक्ष्य: 3.0 ली.',
    fetalKick: 'शिशु की हलचल',
    activeNormal: 'सक्रिय और सामान्य',

    // Fetus / Heart Development Card
    fetalGrowthSuper: 'भ्रूण विकास और अंग',
    digestiveDevTitle: 'पाचन तंत्र विकास',
    week24: 'सप्ताह 24',
    onTrack: 'सामान्य प्रगति',
    aorta: 'महाधमनी',
    pulmonaryArteries: 'फुफ्फुसीय\nधमनियां',
    inferiorVenaCava: 'निम्न\nमहाशिरा',
    fetalHeartRate: 'भ्रूण हृदय गति',
    amnioticFluid: 'एमनियोटिक द्रव',
    placentalFlow: 'नाल रक्त प्रवाह',
    normal: 'सामान्य',

    // Micronutrients
    micronutrientsTitle: 'आवश्यक प्रसवपूर्व सूक्ष्म पोषक तत्व',
    micronutrientsSub: 'मस्तिष्क और हड्डियों के विकास हेतु दैनिक पोषण',
    folateLabel: 'फोलेट / फोलिक एसिड',
    ironLabel: 'आयरन (लौह तत्व)',
    calciumLabel: 'कैल्शियम सेवन',
    dhaLabel: 'डीएचए ओमेगा-3',

    // Hydration Station
    hydrationTitle: 'मातृ जलयोजन (पानी) ट्रैकर',
    hydrationSub: 'एमनियोटिक द्रव और गुर्दे के स्वास्थ्य के लिए आवश्यक',
    addGlass: '+250 मिली गिलास',
    addBottle: '+500 मिली बोतल',

    // Weekly Insights Bar Chart
    weeklyInsightsTitle: 'साप्ताहिक पोषण और जल विश्लेषण',
    weeklyInsightsSub: '7-दिवसीय कैलोरी और पानी की नियमितता',
    days: ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'],

    // Nutrition Log & Manual Entry
    todaysNutrition: 'आज का प्रसवपूर्व पोषण',
    mealsLoggedCount: 'भोजन आज दर्ज किए गए',
    manualBtn: 'मैनुअल',
    scanBtn: 'स्कैन',
    scanMealFab: 'भोजन स्कैन करें',
    breakfast: 'नाश्ता',
    lunch: 'दोपहर का भोजन',
    dinner: 'रात का भोजन',
    snack: 'हल्का नाश्ता',

    // Modals & Profile
    profileTitle: 'माता की प्रोफ़ाइल और विवरण',
    profileSub: 'गर्भावस्था ट्रैकिंग और स्वास्थ्य मापदंड',
    pregnantStatus: '24 सप्ताह की गर्भवती (प्रसव: मार्च 2027)',
    maternalVitals: 'मातृ एवं गर्भावस्था स्वास्थ्य डेटा',
    currentWeight: 'वर्तमान वजन',
    prePregnancy: 'गर्भावस्था से पूर्व',
    bloodGroup: 'रक्त समूह',
    targetAllowance: 'दैनिक कैलोरी लक्ष्य',
    switchToAdmin: 'आशा कार्यकर्ता (Admin) पोर्टल पर जाएं',
    signOutSwitch: 'साइन आउट / भूमिका बदलें',

    // Professional Settings Page
    settingsSubtitle: 'खाता प्रोफ़ाइल, शारीरिक माप और स्वास्थ्य प्राथमिकताएं प्रबंधित करें',
    secAccountProfile: 'खाता और प्रोफ़ाइल',
    verifiedMaternalAccount: 'सत्यापित मातृ खाता',
    displayNameLabel: 'प्रदर्शित नाम',
    secBodyVitals: 'शारीरिक माप और स्वास्थ्य डेटा',
    currentWeightHint: 'दैनिक कैलोरी लक्ष्य निर्धारित करने के लिए',
    heightLabel: 'ऊंचाई (लंबाई)',
    heightHint: 'गर्भावस्था BMI ट्रैकिंग के लिए',
    gestationalWeekLabel: 'गर्भावस्था सप्ताह',
    calculatedBmi: 'गणना किया गया BMI',
    gestationalGain: 'वजन में वृद्धि',
    saveMeasurementsBtn: 'प्रोफ़ाइल और माप सहेजें',
    allChangesSavedBtn: 'सभी बदलाव सहेजे गए',
    secLanguageRegion: 'भाषा और सुगमता',
    appDisplayLanguage: 'ऐप की भाषा चुनें',
    secRemindersPrivacy: 'रिमाइंडर और गोपनीयता',
    hydrationRemindersTitle: 'पानी पीने के रिमाइंडर',
    hydrationRemindersHint: '3.0 ली. दैनिक लक्ष्य के लिए हर 2 घंटे में',
    ifaAlertsTitle: 'आयरन और फोलिक एसिड (IFA) अलर्ट',
    ifaAlertsHint: 'दैनिक शाम की दवा सूचना',
    ashaSyncTitle: 'आशा कार्यकर्ता डेटा सिंक',
    ashaSyncHint: 'वार्ड आशा के साथ साप्ताहिक वजन और पोषण साझा करें',
    appLockTitle: 'ऐप लॉक सुरक्षा',
    appLockHint: 'खोलने पर डिवाइस पिन/बायोमेट्रिक्स आवश्यक',
    secSupportSession: 'सहायता और सत्र',
    aboutGuidelinesTitle: 'ऐप परिचय और नैदानिक दिशानिर्देश',

    // Scan / Manual Meal Modal
    reviewScannedMeal: 'स्कैन किए गए भोजन की समीक्षा करें',
    logMealManually: 'मैनुअल रूप से भोजन दर्ज करें',
    scanInaccurateHint: 'स्कैन सही नहीं है? नीचे भोजन का नाम या कैलोरी बदलें',
    manualEntryHint: 'अपने भोजन और पोषक तत्वों का विवरण दर्ज करें',
    dishNameLabel: 'भोजन का नाम *',
    portionLabel: 'मात्रा / भाग',
    caloriesLabel: 'कैलोरी (kcal) *',
    microOptionalLabel: 'सूक्ष्म पोषक तत्व (वैकल्पिक)',
    saveMealBtn: 'दैनिक पोषण लॉग में सहेजें',
    enterManuallyInstead: 'मैनुअल रूप से दर्ज करें',
    scanMealPortion: 'भोजन की मात्रा स्कैन करें',
    alignFoodPlate: 'पोषण दर्ज करने के लिए थाली को फ्रेम में रखें',

    // Auth Screen
    phoneVerification: 'फ़ोन सत्यापन',
    createAccount: 'नया खाता बनाएं',
    selectRoleSubtitle: 'अपनी भूमिका चुनें और मोबाइल नंबर से सत्यापित करें',
    motherRoleTitle: 'माता / अभिभावक',
    motherRoleDesc: 'आहार, पानी और शिशु देखभाल',
    ashaRoleTitle: 'आशा कार्यकर्ता',
    ashaRoleDesc: 'एडमिन साप्ताहिक निगरानी',
    signInOtp: 'OTP से साइन इन करें',
    signUp: 'साइन अप करें',
    sendOtpBtn: 'रियल-टाइम OTP भेजें',
    verifyOtpBtn: 'OTP सत्यापित करें और आगे बढ़ें',
    verifyAshaBtn: 'OTP सत्यापित करें (ASHA एडमिन)',
    orContinueWith: 'या इसके साथ जारी रखें',

    // ASHA Admin Portal (Monochrome)
    ashaPortalTitle: 'आशा एडमिन पोर्टल',
    assignedMothers: 'पंजीकृत माताएं',
    followUps: 'फॉलो-अप आवश्यक',
    searchPlaceholder: 'माता का नाम, आईडी या वार्ड खोजें...',
    filterAll: 'सभी',
    filterNeedsFollowUp: 'फॉलो-अप',
    registeredParents: 'पंजीकृत माताएं और साप्ताहिक प्रगति',
    callBtn: 'कॉल करें',
    remindBtn: 'रिमाइंडर',
    weeklyLogsBtn: 'साप्ताहिक लॉग',
    recordCheckupBtn: 'साप्ताहिक जांच और डेटा दर्ज करें',
    weeklyHistoryTitle: 'साप्ताहिक निगरानी इतिहास',
    weekRecord: 'सप्ताह का रिकॉर्ड',
    weight: 'वजन',
    bloodPressure: 'रक्तचाप (BP)',
    hemoglobin: 'हीमोग्लोबिन',
    avgIntake: 'औसत सेवन',
    ashaNoteLabel: 'आशा समन्वय टिप्पणी:',
    saveWeeklyRecord: 'साप्ताहिक रिकॉर्ड सहेजें',

    // Reports Screen
    reportsHeaderTitle: 'क्लिनिकल और प्रसवपूर्व रिपोर्ट्स',
    reportsHeaderSubtitle: 'गहन जांच परिणामों की समीक्षा करें या सत्यापित PDF डाउनलोड करें',
    previewReportBtn: 'रिपोर्ट देखें',
    downloadPdfBtn: 'PDF डाउनलोड',
    shareBtn: 'साझा करें',
    clinicalExecSummary: 'क्लिनिकल कार्यकारी सारांश',
    keyBiomarkers: 'मुख्य क्लिनिकल बायोमार्कर',
    detailedObservations: 'विस्तृत नैदानिक अवलोकन',
    verifiedStatus: 'सत्यापित',

    // Calendar Screen
    scheduleHistoryTitle: 'समय-सारणी और इतिहास',
    scheduleHistorySub: 'दैनिक प्रसवपूर्व लॉग और जांच ट्रैक करें',
    dailyIntakeVitality: 'दैनिक आहार और स्वास्थ्य',
    healthScoreLabel: 'स्वास्थ्य',
    mealsLoggedLabel: 'भोजन दर्ज',
    daysTimelineTitle: 'आज की समय-सारणी और रिमाइंडर',
    addLogBtn: 'लॉग जोड़ें',
    noEventsLogged: 'इस तिथि के लिए कोई गतिविधि दर्ज नहीं है।',
    completedStatus: 'पूर्ण',
    upcomingStatus: 'आगामी',
    scheduleActivityTitle: 'गतिविधि / लॉग जोड़ें',
  },

  te: {
    // Brand & Navigation
    appName: 'బ్లూమ్‌మామ్ (BloomMom)',
    weekTrimester: 'వారం 24 • రెండవ త్రైమాసికం',
    tabDashboard: 'డ్యాష్‌బోర్డ్',
    tabReports: 'నివేదికలు',
    tabCalendar: 'క్యాలెండర్',
    tabDiagnostics: 'పరీక్షలు',
    tabSettings: 'సెట్టింగ్‌లు',
    hiGreeting: 'నమస్కారం',
    usernamePlaceholder: 'మీ పేరు నమోదు చేయండి (ఉదా. సోఫియా)',

    // Milestone Banner
    babySizeTitle: 'మీ శిశువు ఖర్బూజా పండు పరిమాణంలో ఉంది',
    babySizeSub: 'వారం 24, రోజు 3 • ప్రసవ తేదీకి ఇంకా 112 రోజులు ఉన్నాయి',
    secondTri: '2వ త్రైమాసికం',

    // 3 Metric Cards
    calories: 'కేలరీలు',
    targetCal: 'లక్ష్యం: 2,350 kcal',
    water: 'నీరు',
    goalWater: 'లక్ష్యం: 3.0 లీ.',
    fetalKick: 'శిశువు కదలికలు',
    activeNormal: 'చురుకుగా & సాధారణం',

    // Fetus / Heart Development Card
    fetalGrowthSuper: 'పిండం ఎదుగుదల & అవయవాలు',
    digestiveDevTitle: 'జీర్ణవ్యవస్థ అభివృద్ధి',
    week24: 'వారం 24',
    onTrack: 'సరైన పురోగతి',
    aorta: 'మహాధమని',
    pulmonaryArteries: 'పుపుస\nధమనులు',
    inferiorVenaCava: 'అధో\nమహాసిర',
    fetalHeartRate: 'శిశువు హృదయ స్పందన',
    amnioticFluid: 'ఉమ్మనీరు (AFI)',
    placentalFlow: 'మావి రక్త ప్రవాహం',
    normal: 'సాధారణం',

    // Micronutrients
    micronutrientsTitle: 'అవసరమైన గర్భధారణ సూక్ష్మపోషకాలు',
    micronutrientsSub: 'మెదడు మరియు ఎముకల ఎదుగుదలకు రోజువారీ పోషకాలు',
    folateLabel: 'ఫోలేట్ / ఫోలిక్ యాసిడ్',
    ironLabel: 'ఐరన్ (ఇనుము)',
    calciumLabel: 'కాల్షియం',
    dhaLabel: 'DHA ఒమేగా-3',

    // Hydration Station
    hydrationTitle: 'తల్లి నీటి వినియోగ ట్రాకర్',
    hydrationSub: 'ఉమ్మనీరు మరియు మూత్రపిండాల ఆరోగ్యానికి చాలా అవసరం',
    addGlass: '+250 మి.లీ గ్లాసు',
    addBottle: '+500 మి.లీ బాటిల్',

    // Weekly Insights Bar Chart
    weeklyInsightsTitle: 'వారపు పోషకాహార & నీటి విశ్లేషణ',
    weeklyInsightsSub: '7-రోజుల కేలరీలు మరియు నీటి సమతుల్యత',
    days: ['సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని', 'ఆది'],

    // Nutrition Log & Manual Entry
    todaysNutrition: 'నేటి గర్భధారణ పోషకాహారం',
    mealsLoggedCount: 'భోజనాలు నేడు నమోదు చేయబడ్డాయి',
    manualBtn: 'మాన్యువల్',
    scanBtn: 'స్కాన్',
    scanMealFab: 'భోజనం స్కాన్ చేయండి',
    breakfast: 'అల్పాహారం',
    lunch: 'మధ్యాహ్న భోజనం',
    dinner: 'రాత్రి భోజనం',
    snack: 'చిరుతిండి',

    // Modals & Profile
    profileTitle: 'తల్లి ప్రొఫైల్ & వివరాలు',
    profileSub: 'గర్భధారణ ట్రాకింగ్ & ఆరోగ్య ప్రమాణాలు',
    pregnantStatus: '24 వారాల గర్భిణి (EDD: మార్చి 2027)',
    maternalVitals: 'తల్లి & గర్భధారణ ఆరోగ్య వివరాలు',
    currentWeight: 'ప్రస్తుత బరువు',
    prePregnancy: 'గర్భధారణకు ముందు',
    bloodGroup: 'రక్త వర్గం',
    targetAllowance: 'రోజువారీ కేలరీ లక్ష్యం',
    switchToAdmin: 'ఆశా వర్కర్ (Admin) పోర్టల్‌కు మారండి',
    signOutSwitch: 'సైన్ అవుట్ / పాత్రను మార్చండి',

    // Professional Settings Page
    settingsSubtitle: 'ఖాతా ప్రొఫైల్, శరీర కొలతలు మరియు ఆరోగ్య ప్రాధాన్యతలను నిర్వహించండి',
    secAccountProfile: 'ఖాతా & ప్రొఫైల్',
    verifiedMaternalAccount: 'ధృవీకరించబడిన తల్లి ఖాతా',
    displayNameLabel: 'ప్రదర్శన పేరు',
    secBodyVitals: 'శరీర కొలతలు & ఆరోగ్య వివరాలు',
    currentWeightHint: 'రోజువారీ కేలరీ లక్ష్యాలను లెక్కించడానికి',
    heightLabel: 'ఎత్తు',
    heightHint: 'గర్భధారణ BMI ట్రాకింగ్ కోసం',
    gestationalWeekLabel: 'గర్భధారణ వారం',
    calculatedBmi: 'లెక్కించిన BMI',
    gestationalGain: 'బరువు పెరుగుదల',
    saveMeasurementsBtn: 'ప్రొఫైల్ & కొలతలను సేవ్ చేయండి',
    allChangesSavedBtn: 'అన్ని మార్పులు సేవ్ చేయబడ్డాయి',
    secLanguageRegion: 'భాష & ప్రాప్యత',
    appDisplayLanguage: 'యాప్ భాషను ఎంచుకోండి',
    secRemindersPrivacy: 'రిమైండర్లు & గోప్యత',
    hydrationRemindersTitle: 'నీటి వినియోగ రిమైండర్లు',
    hydrationRemindersHint: '3.0 లీ. రోజువారీ లక్ష్యం కోసం ప్రతి 2 గంటలకు',
    ifaAlertsTitle: 'ఐరన్ & ఫోలిక్ యాసిడ్ (IFA) అలర్ట్‌లు',
    ifaAlertsHint: 'రోజువారీ సాయంత్రం మాత్రల నోటిఫికేషన్',
    ashaSyncTitle: 'ఆశా వర్కర్ డేటా సింక్',
    ashaSyncHint: 'వార్డు ఆశా వర్కర్‌తో వారపు బరువు & పోషకాహారం పంచుకోండి',
    appLockTitle: 'యాప్ లాక్ రక్షణ',
    appLockHint: 'యాప్ తెరిచినప్పుడు పరికర PIN/బయోమెట్రిక్స్ అవసరం',
    secSupportSession: 'మద్దతు & సెషన్',
    aboutGuidelinesTitle: 'గురించి & క్లినికల్ మార్గదర్శకాలు',

    // Scan / Manual Meal Modal
    reviewScannedMeal: 'స్కాన్ చేసిన భోజనాన్ని సరిచూడండి',
    logMealManually: 'భోజనాన్ని మాన్యువల్‌గా నమోదు చేయండి',
    scanInaccurateHint: 'స్కాన్ సరిగ్గా లేదా? క్రింద పేరు లేదా కేలరీలను మార్చండి',
    manualEntryHint: 'మీ ఆహారం మరియు పోషకాల వివరాలను నమోదు చేయండి',
    dishNameLabel: 'ఆహారం పేరు *',
    portionLabel: 'పరిమాణం',
    caloriesLabel: 'కేలరీలు (kcal) *',
    microOptionalLabel: 'సూక్ష్మపోషకాలు (ఐచ్ఛికం)',
    saveMealBtn: 'రోజువారీ పోషకాహార లాగ్‌లో సేవ్ చేయండి',
    enterManuallyInstead: 'మాన్యువల్‌గా నమోదు చేయండి',
    scanMealPortion: 'భోజనాన్ని స్కాన్ చేయండి',
    alignFoodPlate: 'పోషకాలను నమోదు చేయడానికి ప్లేట్‌ను ఫ్రేమ్‌లో ఉంచండి',

    // Auth Screen
    phoneVerification: 'ఫోన్ ధృవీకరణ',
    createAccount: 'ఖాతాను సృష్టించండి',
    selectRoleSubtitle: 'మీ పాత్రను ఎంచుకుని మొబైల్ నంబర్‌తో ధృవీకరించండి',
    motherRoleTitle: 'తల్లి / తల్లిదండ్రులు',
    motherRoleDesc: 'ఆహారం, నీరు & శిశువు',
    ashaRoleTitle: 'ఆశా వర్కర్',
    ashaRoleDesc: 'అడ్మిన్ వారపు పర్యవేక్షణ',
    signInOtp: 'OTP తో సైన్ ఇన్ చేయండి',
    signUp: 'సైన్ అప్ చేయండి',
    sendOtpBtn: 'రియల్-టైమ్ OTP పంపండి',
    verifyOtpBtn: 'OTP ధృవీకరించి కొనసాగండి',
    verifyAshaBtn: 'OTP ధృవీకరించండి (ASHA అడ్మిన్)',
    orContinueWith: 'లేదా దీనితో కొనసాగండి',

    // ASHA Admin Portal (Monochrome)
    ashaPortalTitle: 'ఆశా అడ్మిన్ పోర్టల్',
    assignedMothers: 'నమోదైన తల్లులు',
    followUps: 'ఫాలో-అప్ అవసరం',
    searchPlaceholder: 'తల్లి పేరు, ID లేదా వార్డు వెతకండి...',
    filterAll: 'అందరూ',
    filterNeedsFollowUp: 'ఫాలో-అప్',
    registeredParents: 'నమోదైన తల్లులు & వారపు పురోగతి',
    callBtn: 'కాల్',
    remindBtn: 'రిమైండర్',
    weeklyLogsBtn: 'వారపు లాగ్‌లు',
    recordCheckupBtn: 'వారపు తనిఖీ & వివరాలు నమోదు చేయండి',
    weeklyHistoryTitle: 'వారపు పర్యవేక్షణ చరిత్ర',
    weekRecord: 'వారం రికార్డు',
    weight: 'బరువు',
    bloodPressure: 'రక్తపోటు (BP)',
    hemoglobin: 'హిమోగ్లోబిన్',
    avgIntake: 'సగటు ఆహారం',
    ashaNoteLabel: 'ఆశా సమన్వయ గమనిక:',
    saveWeeklyRecord: 'వారపు రికార్డును సేవ్ చేయండి',

    // Reports Screen
    reportsHeaderTitle: 'క్లినికల్ & గర్భధారణ నివేదికలు',
    reportsHeaderSubtitle: 'వివరమైన పరీక్ష ఫలితాలను చూడండి లేదా ధృవీకరించిన PDF డౌన్‌లోడ్ చేయండి',
    previewReportBtn: 'నివేదిక చూడండి',
    downloadPdfBtn: 'PDF డౌన్‌లోడ్',
    shareBtn: 'షేర్ చేయండి',
    clinicalExecSummary: 'క్లినికల్ సారాంశం',
    keyBiomarkers: 'ముఖ్య క్లినికల్ బయోమార్కర్లు',
    detailedObservations: 'వివరమైన పరీక్ష పరిశీలనలు',
    verifiedStatus: 'ధృవీకరించబడింది',

    // Calendar Screen
    scheduleHistoryTitle: 'షెడ్యూల్ & చరిత్ర',
    scheduleHistorySub: 'రోజువారీ గర్భధారణ లాగ్‌లను ట్రాక్ చేయండి',
    dailyIntakeVitality: 'రోజువారీ ఆహారం & ఆరోగ్యం',
    healthScoreLabel: 'ఆరోగ్యం',
    mealsLoggedLabel: 'భోజనాలు నమోదు',
    daysTimelineTitle: 'నేటి టైమ్‌లైన్ & రిమైండర్లు',
    addLogBtn: 'లాగ్ జోడించండి',
    noEventsLogged: 'ఈ తేదీకి ఎటువంటి వివరాలు నమోదు కాలేదు.',
    completedStatus: 'పూర్తయింది',
    upcomingStatus: 'రాబోయేవి',
    scheduleActivityTitle: 'కార్యకలాపం / లాగ్ జోడించండి',
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: translations.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: translations[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSelectorBar({
  variant = 'rose',
}: {
  variant?: 'rose' | 'monochrome';
}) {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const isMono = variant === 'monochrome';

  const options: { code: Language; label: string; short: string }[] = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'hi', label: 'हिन्दी', short: 'HI' },
    { code: 'te', label: 'తెలుగు', short: 'TE' },
  ];

  const currentOption =
    options.find((opt) => opt.code === language) || options[0];

  return (
    <View>
      {/* COMPACT DROPDOWN TRIGGER */}
      <TouchableOpacity
        style={[
          styles.dropdownTrigger,
          isMono ? styles.triggerMono : styles.triggerRose,
        ]}
        activeOpacity={0.8}
        onPress={() => setOpen(true)}
      >
        <Globe size={14} color={isMono ? '#0F172A' : '#BE185D'} />
        <Text
          style={[
            styles.triggerText,
            isMono ? styles.textMono : styles.textRose,
          ]}
        >
          {currentOption.label}
        </Text>
        <ChevronDown size={14} color={isMono ? '#0F172A' : '#BE185D'} />
      </TouchableOpacity>

      {/* DROPDOWN OPTIONS MODAL */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => setOpen(false)}
        >
          <View style={styles.menuCard}>
            <Text style={styles.menuHeader}>Select Language</Text>
            {options.map((opt) => {
              const isActive = language === opt.code;
              return (
                <TouchableOpacity
                  key={opt.code}
                  style={[
                    styles.menuItem,
                    isActive &&
                      (isMono ? styles.menuItemMonoActive : styles.menuItemRoseActive),
                  ]}
                  activeOpacity={0.75}
                  onPress={() => {
                    setLanguage(opt.code);
                    setOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.menuItemText,
                      isActive &&
                        (isMono ? styles.menuItemTextMonoActive : styles.menuItemTextRoseActive),
                    ]}
                  >
                    {opt.label}
                  </Text>
                  {isActive && (
                    <Check
                      size={16}
                      color={isMono ? '#0F172A' : '#BE185D'}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  triggerRose: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FBCFE8',
  },
  triggerMono: {
    backgroundColor: '#F4F4F5',
    borderColor: '#D4D4D8',
  },
  triggerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  textRose: {
    color: '#9D174D',
  },
  textMono: {
    color: '#0F172A',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.25)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 88,
    paddingRight: 16,
  },
  menuCard: {
    width: 175,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 8,
    borderWidth: 1,
    borderColor: '#FBCFE8',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 8,
  },
  menuHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 6,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 10,
  },
  menuItemRoseActive: {
    backgroundColor: '#FDF2F8',
  },
  menuItemMonoActive: {
    backgroundColor: '#F4F4F5',
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  menuItemTextRoseActive: {
    color: '#BE185D',
    fontWeight: '800',
  },
  menuItemTextMonoActive: {
    color: '#0F172A',
    fontWeight: '800',
  },
});