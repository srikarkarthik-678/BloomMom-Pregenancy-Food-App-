import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Modal,
  Image,
  TextInput,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import {
  Flame,
  Droplets,
  Activity,
  Camera as CameraIcon,
  X,
  Plus,
  Coffee,
  Sun,
  Moon,
  LogOut,
  ShieldCheck,
  Baby,
  Pill,
  User,
  Edit3,
  Check,
  Settings as SettingsIcon,
  LayoutDashboard,
  FileText,
  Calendar as CalendarIcon,
} from 'lucide-react-native';
import Svg, {
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { CameraView, useCameraPermissions } from 'expo-camera';

import { initialProfile, UserProfile } from './mockData';
import { OnboardingScreen } from './OnboardingScreen';
import {
  AuthPortalScreen,
  UserRole,
  AuthenticatedUser,
} from './AuthPortalScreen';
import { ReportsScreen } from './ReportsScreen';
import { CalendarScreen } from './CalendarScreen';
import { AshaAdminScreen } from './AshaAdminScreen';
import { SettingsScreen } from './SettingsScreen';
import {
  LanguageProvider,
  LanguageSelectorBar,
  useLanguage,
  Language,
} from './LanguageContext';
import { supabase } from './supabase';

const { width } = Dimensions.get('window');

const AppTheme = {
  // Full Soft Pinkish Dashboard Canvas
  bg: '#FDF2F8',
  onboardingBg: '#FDF7F0',
  cardBg: '#FFFFFF',
  cardBorder: '#FBCFE8',
  cardInnerBg: '#FFF5F9',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',

  // Deep Rose Pink Maternal Brand Palette
  primaryRose: '#BE185D',
  darkRose: '#9D174D',
  roseSoft: '#FCE7F3',
  roseBorder: '#F9A8D4',

  // Black Button Palette
  btnBlack: '#0F172A',

  // Secondary Metric Accents
  calorieAmber: '#EA580C',
  primaryBlue: '#2563EB',
  accentAmber: '#D97706',
  accentPink: '#DB2777',
  accentPurple: '#7C3AED',
  error: '#EF4444',

  // Neutral Slate Theme for Settings Screen
  slateBg: '#F8FAFC',

  // Soft Pink Background (#f8e3f4) for the Fetus/Baby Card
  litishHeartBg: '#f8e3f4',
  litishTextPrimary: '#3B1835',
  litishTextSecondary: '#7A4B72',
  pointerBlue: '#2D62ED',
};

interface MealItem {
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  time: string;
  dish: string;
  dishHi?: string;
  dishTe?: string;
  portion: string;
  portionHi?: string;
  portionTe?: string;
  calories: number;
  iron: string;
  dha: string;
  folate: string;
  icon: any;
  color: string;
}

const initialPregnancyMeals: MealItem[] = [
  {
    type: 'Breakfast',
    time: '8:30 AM',
    dish: 'Spinach Omelette, Chia Pudding & Walnuts',
    dishHi: 'पालक ऑमलेट, चिया पुडिंग और अखरोट',
    dishTe: 'పాలకూర ఆమ్లెట్, చియా పుడ్డింగ్ & వాల్‌నట్స్',
    portion: '1 bowl + 2 eggs',
    portionHi: '1 कटोरी + 2 अंडे',
    portionTe: '1 గిన్నె + 2 గుడ్లు',
    calories: 420,
    iron: '4.2 mg',
    dha: '180 mg',
    folate: '140 mcg',
    icon: Coffee,
    color: '#D97706',
  },
  {
    type: 'Lunch',
    time: '1:15 PM',
    dish: 'Steamed Salmon / Tofu Quinoa Bowl with Lentils',
    dishHi: 'दाल के साथ टोफू क्विनोआ बाउल और हरी सब्जियां',
    dishTe: 'పప్పుతో టోఫు క్వినోవా బౌల్ & ఆకుకూరలు',
    portion: '1 balanced plate (380g)',
    portionHi: '1 संतुलित थाली (380 ग्राम)',
    portionTe: '1 సమతుల్య ప్లేట్ (380 గ్రా)',
    calories: 580,
    iron: '6.8 mg',
    dha: '320 mg',
    folate: '210 mcg',
    icon: Sun,
    color: '#BE185D',
  },
  {
    type: 'Dinner',
    time: '7:45 PM',
    dish: 'Paneer Makhani with Brown Rice & Steamed Broccoli',
    dishHi: 'पनीर मखनी, ब्राउन राइस और उबली हुई ब्रोकली',
    dishTe: 'పనీర్ మఖానీ, బ్రౌన్ రైస్ & ఉడికించిన బ్రోకలీ',
    portion: '1 bowl (320g)',
    portionHi: '1 कटोरी (320 ग्राम)',
    portionTe: '1 గిన్నె (320 గ్రా)',
    calories: 480,
    iron: '5.1 mg',
    dha: '90 mg',
    folate: '160 mcg',
    icon: Moon,
    color: '#2563EB',
  },
];

function MainApp() {
  const { t, language } = useLanguage();

  const [currentScreen, setCurrentScreen] = useState<'onboarding' | 'auth' | 'dashboard'>('auth');
  const [userRole, setUserRole] = useState<UserRole>('mother');
  const [ashaWorkerName, setAshaWorkerName] = useState('Sunita Kumari (ASHA ID: #4092)');
  const [profile, setProfile] = useState<UserProfile>(initialProfile);
  const [activeTab, setActiveTab] = useState<'Dashboard' | 'Reports' | 'Calendar' | 'Settings'>('Dashboard');
  const [waterGlasses, setWaterGlasses] = useState(9);

  // Meals & Manual/Scan Correction Modal State
  const [meals, setMeals] = useState<MealItem[]>(initialPregnancyMeals);
  const [isMealModalOpen, setIsMealModalOpen] = useState(false);
  const [isFromScan, setIsFromScan] = useState(false);
  const [mealType, setMealType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'>('Lunch');
  const [dishName, setDishName] = useState('');
  const [portionSize, setPortionSize] = useState('');
  const [caloriesInput, setCaloriesInput] = useState('');
  const [ironInput, setIronInput] = useState('');
  const [folateInput, setFolateInput] = useState('');
  const [dhaInput, setDhaInput] = useState('');

  // Profile & Camera Modals
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  // Restore active Supabase session automatically on app launch
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        if (prof) {
          const role = prof.role as UserRole;
          setUserRole(role);
          if (role === 'asha_admin') {
            setAshaWorkerName(`${prof.full_name} (${prof.phone})`);
          } else {
            setProfile((prev) => ({
              ...prev,
              name: prof.full_name || prev.name,
              email: prof.phone || prev.email,
            }));
          }
          setCurrentScreen('dashboard');
        }
      }
    });
  }, []);

  const totalCalories = meals.reduce((sum, item) => sum + item.calories, 0);
  const isSettingsView = activeTab === 'Settings';

  const mealTypeLabels: Record<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack', string> = {
    Breakfast: t.breakfast,
    Lunch: t.lunch,
    Dinner: t.dinner,
    Snack: t.snack,
  };

  const getLocalizedDish = (meal: MealItem, lang: Language) => {
    if (lang === 'hi' && meal.dishHi) return meal.dishHi;
    if (lang === 'te' && meal.dishTe) return meal.dishTe;
    return meal.dish;
  };

  const getLocalizedPortion = (meal: MealItem, lang: Language) => {
    if (lang === 'hi' && meal.portionHi) return meal.portionHi;
    if (lang === 'te' && meal.portionTe) return meal.portionTe;
    return meal.portion;
  };

  const ironLabelText = language === 'hi' ? 'आयरन' : language === 'te' ? 'ఐరన్' : 'Iron';
  const folateLabelText = language === 'hi' ? 'फोलेट' : language === 'te' ? 'ఫోలేట్' : 'Folate';

  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
  };

  const handleOpenScan = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        handleOpenManualEntry();
        return;
      }
    }
    setIsCameraActive(true);
  };

  const handleCaptureScan = () => {
    setIsCameraActive(false);
    setIsFromScan(true);
    setMealType('Lunch');
    setDishName('Chapati with Dal & Spinach (AI Detected)');
    setPortionSize('2 rotis + 1 bowl (300g)');
    setCaloriesInput('410');
    setIronInput('4.5 mg');
    setFolateInput('130 mcg');
    setDhaInput('40 mg');
    setIsMealModalOpen(true);
  };

  const handleOpenManualEntry = () => {
    setIsCameraActive(false);
    setIsFromScan(false);
    setMealType('Snack');
    setDishName('');
    setPortionSize('');
    setCaloriesInput('');
    setIronInput('');
    setFolateInput('');
    setDhaInput('');
    setIsMealModalOpen(true);
  };

  const handleSaveMealEntry = () => {
    if (!dishName.trim()) return;

    const iconMap = {
      Breakfast: { icon: Coffee, color: '#D97706' },
      Lunch: { icon: Sun, color: '#BE185D' },
      Dinner: { icon: Moon, color: '#2563EB' },
      Snack: { icon: Flame, color: '#DB2777' },
    };

    const newMeal: MealItem = {
      type: mealType,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dish: dishName.trim(),
      portion: portionSize.trim() || '1 serving',
      calories: parseInt(caloriesInput, 10) || 0,
      iron: ironInput.trim() || '0 mg',
      folate: folateInput.trim() || '0 mcg',
      dha: dhaInput.trim() || '0 mg',
      icon: iconMap[mealType].icon,
      color: iconMap[mealType].color,
    };

    setMeals((prev) => [newMeal, ...prev]);
    setIsMealModalOpen(false);
  };

  const handleAuthSuccess = (authUser: AuthenticatedUser) => {
    setUserRole(authUser.role);
    if (authUser.role === 'asha_admin') {
      setAshaWorkerName(`${authUser.fullName} (${authUser.phone})`);
    } else {
      setProfile((prev) => ({
        ...prev,
        name: authUser.fullName,
        email: authUser.phone,
      }));
    }
    setCurrentScreen('dashboard');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsProfileModalOpen(false);
    setUserRole('mother');
    setActiveTab('Dashboard');
    setCurrentScreen('auth');
  };

  if (currentScreen === 'onboarding') {
    return (
      <View style={{ flex: 1, backgroundColor: AppTheme.onboardingBg }}>
        <RNStatusBar barStyle="dark-content" />
        <OnboardingScreen onLetsGo={() => setCurrentScreen('auth')} />
      </View>
    );
  }

  if (currentScreen === 'auth') {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <RNStatusBar barStyle="dark-content" />
        <AuthPortalScreen
          onBack={() => setCurrentScreen('onboarding')}
          onAuthSuccess={handleAuthSuccess}
        />
      </View>
    );
  }

  if (currentScreen === 'dashboard' && userRole === 'asha_admin') {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <RNStatusBar barStyle="dark-content" />
        <AshaAdminScreen
          ashaName={ashaWorkerName}
          onSignOut={handleSignOut}
        />
      </View>
    );
  }

  const bottomTabs: {
    key: 'Dashboard' | 'Reports' | 'Calendar' | 'Settings';
    label: string;
    icon: any;
  }[] = [
    { key: 'Dashboard', label: t.tabDashboard, icon: LayoutDashboard },
    { key: 'Reports', label: t.tabReports, icon: FileText },
    { key: 'Calendar', label: t.tabCalendar, icon: CalendarIcon },
    { key: 'Settings', label: t.tabSettings, icon: SettingsIcon },
  ];

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        isSettingsView && { backgroundColor: AppTheme.slateBg },
      ]}
    >
      <RNStatusBar barStyle="dark-content" />

      {/* CLEAN SINGLE-ROW TOP HEADER WITH LANGUAGE DROPDOWN BESIDE PROFILE */}
      {!isSettingsView && (
        <View style={styles.topNav}>
          <View style={styles.brandRow}>
            <View style={styles.brandLogoCircle}>
              <Activity size={18} color="#FFF" />
            </View>
            <View>
              <Text style={styles.brandName}>{t.appName}</Text>
              <Text style={styles.brandSub}>{t.weekTrimester}</Text>
            </View>
          </View>

          <View style={styles.topRightRow}>
            <LanguageSelectorBar variant="rose" />

            <TouchableOpacity
              style={styles.profileOnlyBtn}
              activeOpacity={0.7}
              onPress={() => setIsProfileModalOpen(true)}
            >
              <View style={styles.userAvatar}>
                <User size={18} color="#FFF" />
              </View>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* GREETING HEADER */}
      {activeTab === 'Dashboard' && (
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingText}>
            {t.hiGreeting}, <Text style={styles.greetingUsername}>{profile.name}</Text>
          </Text>
        </View>
      )}

      {/* MAIN CONTENT AREA */}
      <View style={styles.contentWrapper}>
        {activeTab === 'Reports' ? (
          <ReportsScreen />
        ) : activeTab === 'Calendar' ? (
          <CalendarScreen />
        ) : activeTab === 'Settings' ? (
          <SettingsScreen
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onBack={() => setActiveTab('Dashboard')}
            onSignOut={handleSignOut}
          />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            {/* PREGNANCY MILESTONE BANNER */}
            <View style={styles.pregnancyBanner}>
              <View style={styles.bannerIconWrap}>
                <Baby size={24} color={AppTheme.primaryRose} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bannerTitle}>{t.babySizeTitle}</Text>
                <Text style={styles.bannerSub}>{t.babySizeSub}</Text>
              </View>
              <View style={styles.bannerPill}>
                <Text style={styles.bannerPillText}>{t.secondTri}</Text>
              </View>
            </View>

            {/* 3 WHITE METRIC CARDS */}
            <View style={styles.metricCardsRow}>
              <View style={styles.statBox}>
                <View style={styles.statBoxTop}>
                  <Flame size={16} color={AppTheme.calorieAmber} />
                  <Text style={styles.statBoxHeader}>{t.calories}</Text>
                </View>
                <Text style={styles.statBoxVal}>{totalCalories.toLocaleString()}</Text>
                <Text style={styles.statBoxSub}>{t.targetCal}</Text>
              </View>

              <View style={styles.statBox}>
                <View style={styles.statBoxTop}>
                  <Droplets size={16} color={AppTheme.primaryBlue} />
                  <Text style={styles.statBoxHeader}>{t.water}</Text>
                </View>
                <Text style={styles.statBoxVal}>{(waterGlasses * 0.25).toFixed(1)} L</Text>
                <Text style={styles.statBoxSub}>{t.goalWater}</Text>
              </View>

              <View style={styles.statBox}>
                <View style={styles.statBoxTop}>
                  <Activity size={16} color={AppTheme.primaryRose} />
                  <Text style={styles.statBoxHeader}>{t.fetalKick}</Text>
                </View>
                <Text style={styles.statBoxVal}>12 / hr</Text>
                <Text style={styles.statBoxSub}>{t.activeNormal}</Text>
              </View>
            </View>

            {/* FETUS / BABY IMAGE CARD WITH #f8e3f4 BACKGROUND */}
            <View
              style={[
                styles.whiteCard,
                styles.heartCardContainer,
                {
                  backgroundColor: AppTheme.litishHeartBg,
                  borderColor: '#EBC8E4',
                },
              ]}
            >
              <View style={styles.overallHeader}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={[styles.cardSuperTitle, { color: AppTheme.litishTextSecondary }]}>
                    {t.fetalGrowthSuper}
                  </Text>
                  <Text style={[styles.cardMainTitle, { color: AppTheme.litishTextPrimary }]}>
                    {t.digestiveDevTitle}
                  </Text>
                </View>
                <View style={styles.heartScoreContainer}>
                  <Text style={[styles.heartScoreBig, { color: AppTheme.litishTextPrimary }]}>
                    {t.week24}
                  </Text>
                  <View style={styles.activePillLitish}>
                    <Text style={styles.activePillTextLitish}>{t.onTrack}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.heartDisplayArea}>
                <Image
                  source={require('./Gemini_Generated_Image_wcahcbwcahcbwcah.png')}
                  style={styles.heartImage}
                  resizeMode="contain"
                />

                <View style={styles.pointerAortaWrap}>
                
                  
                </View>

                <View style={styles.pointerPulmonaryWrap}>
                 
                 
                </View>

                <View style={styles.pointerVenaCavaWrap}>
                  <View>
                   
                  </View>
                 
                </View>
              </View>

              <View style={styles.heartCardFooterLitish}>
                <View style={styles.heartMiniMetric}>
                  <Text style={[styles.miniMetricLabel, { color: AppTheme.litishTextSecondary }]}>
                    {t.fetalHeartRate}
                  </Text>
                  <Text style={[styles.miniMetricValue, { color: AppTheme.litishTextPrimary }]}>
                    144 bpm
                  </Text>
                </View>
                <View style={styles.miniMetricDividerLitish} />
                <View style={styles.heartMiniMetric}>
                  <Text style={[styles.miniMetricLabel, { color: AppTheme.litishTextSecondary }]}>
                    {t.amnioticFluid}
                  </Text>
                  <Text style={[styles.miniMetricValue, { color: AppTheme.darkRose }]}>
                    AFI 14 cm
                  </Text>
                </View>
                <View style={styles.miniMetricDividerLitish} />
                <View style={styles.heartMiniMetric}>
                  <Text style={[styles.miniMetricLabel, { color: AppTheme.litishTextSecondary }]}>
                    {t.placentalFlow}
                  </Text>
                  <Text style={[styles.miniMetricValue, { color: '#1B47C5' }]}>{t.normal}</Text>
                </View>
              </View>
            </View>

            {/* MICRONUTRIENT CARD */}
            <View style={styles.whiteCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.sectionTitle}>{t.micronutrientsTitle}</Text>
                  <Text style={styles.sectionSub}>{t.micronutrientsSub}</Text>
                </View>
                <Pill size={18} color={AppTheme.primaryRose} />
              </View>

              <View style={styles.microGrid}>
                <View style={styles.microBox}>
                  <Text style={styles.microLabel}>{t.folateLabel}</Text>
                  <Text style={styles.microVal}>510 / 600 mcg</Text>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: '85%', backgroundColor: AppTheme.primaryRose },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.microBox}>
                  <Text style={styles.microLabel}>{t.ironLabel}</Text>
                  <Text style={styles.microVal}>22 / 27 mg</Text>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: '81%', backgroundColor: AppTheme.accentAmber },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.microBox}>
                  <Text style={styles.microLabel}>{t.calciumLabel}</Text>
                  <Text style={styles.microVal}>850 / 1000 mg</Text>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: '85%', backgroundColor: AppTheme.primaryBlue },
                      ]}
                    />
                  </View>
                </View>

                <View style={styles.microBox}>
                  <Text style={styles.microLabel}>{t.dhaLabel}</Text>
                  <Text style={styles.microVal}>280 / 300 mg</Text>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: '93%', backgroundColor: AppTheme.accentPurple },
                      ]}
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* HYDRATION STATION (BLACK BUTTONS) */}
            <View style={styles.whiteCard}>
              <View style={styles.hydrationHeaderRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.sectionTitle}>{t.hydrationTitle}</Text>
                  <Text style={styles.sectionSub}>{t.hydrationSub}</Text>
                </View>
                <Text style={styles.waterCountBig}>{(waterGlasses * 0.25).toFixed(1)} / 3.0 L</Text>
              </View>

              <View style={styles.glassCupsRow}>
                {Array.from({ length: 12 }).map((_, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.cupIndicator,
                      idx < waterGlasses && styles.cupIndicatorFilled,
                    ]}
                    onPress={() => setWaterGlasses(idx + 1)}
                  >
                    <Droplets
                      size={12}
                      color={idx < waterGlasses ? '#FFF' : AppTheme.textMuted}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.waterActionRow}>
                <TouchableOpacity
                  style={styles.waterAddBtn}
                  activeOpacity={0.85}
                  onPress={() => setWaterGlasses((prev) => Math.min(prev + 1, 16))}
                >
                  <Plus size={14} color="#FFFFFF" />
                  <Text style={styles.waterAddBtnText}>{t.addGlass}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.waterAddBtn}
                  activeOpacity={0.85}
                  onPress={() => setWaterGlasses((prev) => Math.min(prev + 2, 16))}
                >
                  <Plus size={14} color="#FFFFFF" />
                  <Text style={styles.waterAddBtnText}>{t.addBottle}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* WEEKLY INSIGHTS BAR CHART */}
            <View style={styles.whiteCard}>
              <View style={styles.chartHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.chartTitle}>{t.weeklyInsightsTitle}</Text>
                  <Text style={styles.chartSub}>{t.weeklyInsightsSub}</Text>
                </View>
                <View style={styles.chartLegends}>
                  <View style={styles.legendItem}>
                    <View
                      style={[styles.legendDot, { backgroundColor: AppTheme.primaryRose }]}
                    />
                    <Text style={styles.legendText}>{t.calories}</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View
                      style={[styles.legendDot, { backgroundColor: AppTheme.primaryBlue }]}
                    />
                    <Text style={styles.legendText}>{t.water}</Text>
                  </View>
                </View>
              </View>

              <Svg height="165" width="100%" viewBox="0 0 340 165">
                <Path
                  d="M 10 25 L 330 25 M 10 62 L 330 62 M 10 99 L 330 99 M 10 136 L 330 136"
                  stroke="#FCE7F3"
                  strokeWidth="1"
                />

                {[
                  { calHeight: 35, waterHeight: 20 },
                  { calHeight: 70, waterHeight: 45 },
                  { calHeight: 48, waterHeight: 90 },
                  { calHeight: 92, waterHeight: 55 },
                  { calHeight: 82, waterHeight: 30 },
                  { calHeight: 102, waterHeight: 105 },
                  { calHeight: 72, waterHeight: 62 },
                ].map((item, i) => {
                  const groupX = 18 + i * 45;
                  const baselineY = 136;

                  return (
                    <React.Fragment key={i}>
                      <Rect
                        x={groupX}
                        y={baselineY - item.calHeight}
                        width="11"
                        height={item.calHeight}
                        rx="4"
                        fill={AppTheme.primaryRose}
                      />
                      <Rect
                        x={groupX + 14}
                        y={baselineY - item.waterHeight}
                        width="11"
                        height={item.waterHeight}
                        rx="4"
                        fill={AppTheme.primaryBlue}
                      />
                      <SvgText
                        x={groupX + 12.5}
                        y="154"
                        fontSize="10"
                        fill={AppTheme.textSecondary}
                        textAnchor="middle"
                        fontWeight="600"
                      >
                        {t.days[i]}
                      </SvgText>
                    </React.Fragment>
                  );
                })}
              </Svg>
            </View>

            {/* PRENATAL MEALS LOG WITH BLACK MANUAL & SCAN BUTTONS */}
            <View style={styles.mealsSection}>
              <View style={styles.sectionHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionTitle}>{t.todaysNutrition}</Text>
                  <Text style={styles.sectionSub}>
                    {meals.length} {t.mealsLoggedCount}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity
                    style={styles.blackPillBtn}
                    activeOpacity={0.85}
                    onPress={handleOpenManualEntry}
                  >
                    <Edit3 size={14} color="#FFFFFF" />
                    <Text style={styles.blackPillBtnText}>{t.manualBtn}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.blackPillBtn}
                    activeOpacity={0.85}
                    onPress={handleOpenScan}
                  >
                    <CameraIcon size={14} color="#FFFFFF" />
                    <Text style={styles.blackPillBtnText}>{t.scanBtn}</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {meals.map((meal, index) => {
                const IconComponent = meal.icon;
                return (
                  <View key={`${meal.type}-${index}`} style={styles.whiteMealCard}>
                    <View style={[styles.mealIconCircle, { backgroundColor: meal.color + '18' }]}>
                      <IconComponent size={20} color={meal.color} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <View style={styles.mealTypeRow}>
                        <Text style={styles.mealType}>{mealTypeLabels[meal.type]}</Text>
                        <Text style={styles.mealTime}>{meal.time}</Text>
                      </View>
                      <Text style={styles.mealDish}>{getLocalizedDish(meal, language)}</Text>
                      <Text style={styles.mealPortion}>{getLocalizedPortion(meal, language)}</Text>
                      <View style={styles.macroTagRow}>
                        <Text style={styles.macroBadge}>{ironLabelText}: {meal.iron}</Text>
                        <Text style={styles.macroBadge}>{folateLabelText}: {meal.folate}</Text>
                        <Text style={styles.macroBadge}>DHA: {meal.dha}</Text>
                      </View>
                    </View>
                    <View style={styles.mealCalWrap}>
                      <Text style={styles.mealCalNumber}>{meal.calories}</Text>
                      <Text style={styles.mealCalLabel}>kcal</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>

      {/* FLOATING ACTION SCAN BUTTON (POSITIONED ABOVE BOTTOM NAVBAR) */}
      {!isSettingsView && (
        <TouchableOpacity
          style={styles.floatingScanBtn}
          activeOpacity={0.88}
          onPress={handleOpenScan}
        >
          <CameraIcon size={20} color="#FFF" />
          <Text style={styles.fabText}>{t.scanMealFab}</Text>
        </TouchableOpacity>
      )}

      {/* HEALTHIFYME-STYLE FIXED BOTTOM NAVIGATION BAR */}
      <View style={styles.bottomNavContainer}>
        {bottomTabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.bottomNavItem}
              activeOpacity={0.75}
              onPress={() => setActiveTab(tab.key)}
            >
              <View
                style={[
                  styles.bottomNavIconWrap,
                  isActive && styles.bottomNavIconWrapActive,
                ]}
              >
                <IconComponent
                  size={20}
                  color={isActive ? AppTheme.primaryRose : AppTheme.textSecondary}
                  strokeWidth={isActive ? 2.4 : 2}
                />
              </View>
              <Text
                style={[
                  styles.bottomNavLabel,
                  isActive && styles.bottomNavLabelActive,
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* USER PROFILE & PREGNANCY AUTH DETAILS MODAL */}
      <Modal visible={isProfileModalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.profileSheet}>
            <View style={styles.profileModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileModalTitle}>{t.profileTitle}</Text>
                <Text style={styles.profileModalSub}>{t.profileSub}</Text>
              </View>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setIsProfileModalOpen(false)}
              >
                <X size={20} color={AppTheme.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.userBanner}>
              <View style={styles.userBannerAvatar}>
                <Text style={styles.userBannerAvatarText}>
                  {profile.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ marginLeft: 14, flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.userBannerName}>{profile.name}</Text>
                  <ShieldCheck size={16} color={AppTheme.primaryRose} />
                </View>
                <Text style={styles.userBannerEmail}>{profile.email}</Text>
                <View style={styles.dietTag}>
                  <Baby size={12} color={AppTheme.primaryRose} />
                  <Text style={styles.dietTagText}>{t.pregnantStatus}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionSubtitle}>{t.maternalVitals}</Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>{t.currentWeight}</Text>
                <Text style={styles.metricValue}>{profile.weight} kg</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>{t.heightLabel}</Text>
                <Text style={styles.metricValue}>{profile.height} cm</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>{t.bloodGroup}</Text>
                <Text style={[styles.metricValue, { color: AppTheme.primaryBlue }]}>
                  O Positive
                </Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>{t.targetAllowance}</Text>
                <Text style={[styles.metricValue, { color: AppTheme.primaryRose }]}>
                  2,350 kcal
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.signOutBtn} activeOpacity={0.85} onPress={handleSignOut}>
              <LogOut size={18} color="#FFFFFF" />
              <Text style={styles.signOutText}>{t.signOutSwitch}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* CAMERA SCAN MODAL WITH MANUAL FALLBACK */}
      <Modal visible={isCameraActive} animationType="slide">
        <View style={styles.cameraContainer}>
          <CameraView style={styles.camera} facing="back">
            <SafeAreaView style={styles.cameraOverlay}>
              <View style={styles.cameraTopBar}>
                <Text style={styles.cameraTitle}>{t.scanMealPortion}</Text>
                <TouchableOpacity
                  style={styles.cameraCloseBtn}
                  onPress={() => setIsCameraActive(false)}
                >
                  <X size={22} color="#FFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.targetFrame}>
                <View style={[styles.frameCorner, styles.fTL]} />
                <View style={[styles.frameCorner, styles.fTR]} />
                <View style={[styles.frameCorner, styles.fBL]} />
                <View style={[styles.frameCorner, styles.fBR]} />
                <Text style={styles.targetHint}>{t.alignFoodPlate}</Text>
              </View>

              <View style={styles.cameraBottomBar}>
                <TouchableOpacity
                  style={styles.shutterBtn}
                  onPress={handleCaptureScan}
                >
                  <View style={styles.shutterInner} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cameraManualFallbackBtn}
                  onPress={handleOpenManualEntry}
                >
                  <Edit3 size={15} color="#FFF" />
                  <Text style={styles.cameraManualFallbackText}>{t.enterManuallyInstead}</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </CameraView>
        </View>
      </Modal>

      {/* SCAN REVIEW & MANUAL MEAL ENTRY MODAL */}
      <Modal visible={isMealModalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.profileSheet}>
            <View style={styles.profileModalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.profileModalTitle}>
                  {isFromScan ? t.reviewScannedMeal : t.logMealManually}
                </Text>
                <Text style={styles.profileModalSub}>
                  {isFromScan ? t.scanInaccurateHint : t.manualEntryHint}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setIsMealModalOpen(false)}
              >
                <X size={20} color={AppTheme.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Meal Type Selector */}
            <View style={styles.mealTypeSelectorRow}>
              {(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const).map((type) => {
                const active = mealType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    style={[styles.mealTypeChip, active && styles.mealTypeChipActive]}
                    onPress={() => setMealType(type)}
                  >
                    <Text
                      style={[
                        styles.mealTypeChipText,
                        active && styles.mealTypeChipTextActive,
                      ]}
                    >
                      {mealTypeLabels[type]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.inputLabel}>{t.dishNameLabel}</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. Ragi Malt with Jaggery & Almonds"
              placeholderTextColor={AppTheme.textMuted}
              value={dishName}
              onChangeText={setDishName}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>{t.portionLabel}</Text>
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="e.g. 1 bowl (250g)"
                  placeholderTextColor={AppTheme.textMuted}
                  value={portionSize}
                  onChangeText={setPortionSize}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>{t.caloriesLabel}</Text>
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="e.g. 340"
                  placeholderTextColor={AppTheme.textMuted}
                  keyboardType="numeric"
                  value={caloriesInput}
                  onChangeText={setCaloriesInput}
                />
              </View>
            </View>

            <Text style={styles.inputLabel}>{t.microOptionalLabel}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                style={[styles.modalTextInput, { flex: 1 }]}
                placeholder="Iron (mg)"
                placeholderTextColor={AppTheme.textMuted}
                value={ironInput}
                onChangeText={setIronInput}
              />
              <TextInput
                style={[styles.modalTextInput, { flex: 1 }]}
                placeholder="Folate (mcg)"
                placeholderTextColor={AppTheme.textMuted}
                value={folateInput}
                onChangeText={setFolateInput}
              />
              <TextInput
                style={[styles.modalTextInput, { flex: 1 }]}
                placeholder="DHA (mg)"
                placeholderTextColor={AppTheme.textMuted}
                value={dhaInput}
                onChangeText={setDhaInput}
              />
            </View>

            <TouchableOpacity
              style={styles.saveMealBtn}
              activeOpacity={0.85}
              onPress={handleSaveMealEntry}
            >
              <Check size={18} color="#FFF" />
              <Text style={styles.saveMealBtnText}>{t.saveMealBtn}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppTheme.bg,
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight || 28) + 8 : 0,
  },
  contentWrapper: {
    flex: 1,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
    backgroundColor: AppTheme.bg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandLogoCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: AppTheme.primaryRose,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: AppTheme.primaryRose,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  brandName: {
    fontSize: 18,
    fontWeight: '800',
    color: AppTheme.textPrimary,
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 11,
    color: AppTheme.textSecondary,
    fontWeight: '600',
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileOnlyBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppTheme.cardBg,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: AppTheme.primaryRose,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AppTheme.primaryRose,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greetingContainer: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 4,
    backgroundColor: AppTheme.bg,
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '700',
    color: AppTheme.textPrimary,
    letterSpacing: -0.3,
  },
  greetingUsername: {
    fontWeight: '800',
    color: AppTheme.primaryRose,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 150,
    gap: 14,
    backgroundColor: AppTheme.bg,
  },
  pregnancyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.cardBg,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    gap: 12,
    shadowColor: AppTheme.primaryRose,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  bannerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AppTheme.roseSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: AppTheme.darkRose,
  },
  bannerSub: {
    fontSize: 11,
    color: AppTheme.primaryRose,
    marginTop: 2,
  },
  bannerPill: {
    backgroundColor: AppTheme.roseSoft,
    borderWidth: 1,
    borderColor: AppTheme.roseBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bannerPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: AppTheme.darkRose,
  },
  metricCardsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    backgroundColor: AppTheme.cardBg,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    shadowColor: AppTheme.primaryRose,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  statBoxTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statBoxHeader: {
    fontSize: 11,
    fontWeight: '600',
    color: AppTheme.textSecondary,
  },
  statBoxVal: {
    color: AppTheme.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 6,
  },
  statBoxSub: {
    color: AppTheme.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  whiteCard: {
    backgroundColor: AppTheme.cardBg,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    shadowColor: AppTheme.primaryRose,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  heartCardContainer: {
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  overallHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  cardSuperTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  cardMainTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heartScoreContainer: {
    alignItems: 'flex-end',
  },
  heartScoreBig: {
    fontSize: 20,
    fontWeight: '800',
  },
  activePillLitish: {
    backgroundColor: 'rgba(190, 24, 93, 0.14)',
    borderWidth: 1,
    borderColor: AppTheme.primaryRose,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 2,
  },
  activePillTextLitish: {
    color: AppTheme.darkRose,
    fontSize: 11,
    fontWeight: '700',
  },
  heartDisplayArea: {
    width: '100%',
    height: 270,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginVertical: 4,
  },
  heartImage: {
    width: 220,
    height: 250,
  },
  pointerLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  pointerDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    borderWidth: 1.5,
    borderColor: AppTheme.pointerBlue,
  },
  pointerAortaWrap: {
    position: 'absolute',
    top: 50,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointerLineAorta: {
    width: 55,
    height: 1.5,
    backgroundColor: AppTheme.pointerBlue,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginLeft: 6,
  },
  pointerPulmonaryWrap: {
    position: 'absolute',
    top: 110,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointerLinePulmonary: {
    width: 65,
    height: 1.5,
    backgroundColor: AppTheme.pointerBlue,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  pointerVenaCavaWrap: {
    position: 'absolute',
    bottom: 40,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pointerLineVenaCava: {
    width: 45,
    height: 1.5,
    backgroundColor: AppTheme.pointerBlue,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginLeft: 6,
  },
  heartCardFooterLitish: {
    flexDirection: 'row',
    backgroundColor: 'rgba(157, 23, 77, 0.06)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(157, 23, 77, 0.14)',
  },
  heartMiniMetric: {
    flex: 1,
    alignItems: 'center',
  },
  miniMetricLabel: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },
  miniMetricValue: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  miniMetricDividerLitish: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(157, 23, 77, 0.16)',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: AppTheme.textPrimary,
  },
  sectionSub: {
    fontSize: 11,
    color: AppTheme.textSecondary,
    marginTop: 2,
  },
  microGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  microBox: {
    flexBasis: '48%',
    backgroundColor: AppTheme.cardInnerBg,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
  },
  microLabel: {
    fontSize: 11,
    color: AppTheme.textSecondary,
    fontWeight: '600',
  },
  microVal: {
    fontSize: 13,
    fontWeight: '800',
    color: AppTheme.textPrimary,
    marginTop: 4,
  },
  progressBarBg: {
    height: 5,
    backgroundColor: '#FCE7F3',
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  hydrationHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  waterCountBig: {
    fontSize: 15,
    fontWeight: '800',
    color: AppTheme.primaryRose,
  },
  glassCupsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  cupIndicator: {
    width: 22,
    height: 32,
    borderRadius: 6,
    backgroundColor: AppTheme.cardInnerBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
  },
  cupIndicatorFilled: {
    backgroundColor: AppTheme.primaryRose,
    borderColor: AppTheme.primaryRose,
  },
  waterActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  waterAddBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    backgroundColor: AppTheme.btnBlack,
    borderRadius: 14,
  },
  waterAddBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: AppTheme.textPrimary,
  },
  chartSub: {
    fontSize: 11,
    color: AppTheme.textSecondary,
  },
  chartLegends: {
    flexDirection: 'row',
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    color: AppTheme.textSecondary,
    fontWeight: '600',
  },
  mealsSection: {
    marginTop: 2,
  },
  blackPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: AppTheme.btnBlack,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
  },
  blackPillBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  whiteMealCard: {
    backgroundColor: AppTheme.cardBg,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    shadowColor: AppTheme.primaryRose,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  mealIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mealType: {
    fontSize: 14,
    fontWeight: '700',
    color: AppTheme.textPrimary,
  },
  mealTime: {
    fontSize: 11,
    color: AppTheme.textSecondary,
  },
  mealDish: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginTop: 2,
  },
  mealPortion: {
    fontSize: 11,
    color: AppTheme.textSecondary,
  },
  macroTagRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  macroBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: AppTheme.textPrimary,
    backgroundColor: AppTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mealCalWrap: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  mealCalNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: AppTheme.textPrimary,
  },
  mealCalLabel: {
    fontSize: 11,
    color: AppTheme.textSecondary,
  },
  floatingScanBtn: {
    position: 'absolute',
    bottom: 84,
    right: 16,
    backgroundColor: AppTheme.btnBlack,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 28,
    gap: 7,
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
  },
  fabText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },

  // HealthifyMe-style Bottom Navigation Bar
  bottomNavContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: AppTheme.cardBorder,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 10 : 12,
    paddingHorizontal: 8,
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 10,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  bottomNavIconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 16,
  },
  bottomNavIconWrapActive: {
    backgroundColor: AppTheme.roseSoft,
  },
  bottomNavLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: AppTheme.textSecondary,
  },
  bottomNavLabelActive: {
    color: AppTheme.primaryRose,
    fontWeight: '800',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  profileSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderColor: AppTheme.cardBorder,
  },
  profileModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileModalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: AppTheme.textPrimary,
  },
  profileModalSub: {
    fontSize: 12,
    color: AppTheme.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: AppTheme.cardInnerBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
  },
  userBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.cardInnerBg,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    marginTop: 12,
  },
  userBannerAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: AppTheme.btnBlack,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userBannerAvatarText: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '700',
  },
  userBannerName: {
    fontSize: 16,
    fontWeight: '700',
    color: AppTheme.textPrimary,
  },
  userBannerEmail: {
    fontSize: 12,
    color: AppTheme.textSecondary,
    marginTop: 2,
  },
  dietTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: AppTheme.roseSoft,
    borderWidth: 1,
    borderColor: AppTheme.primaryRose,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  dietTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: AppTheme.darkRose,
  },
  sectionSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: AppTheme.textSecondary,
    marginTop: 18,
    marginBottom: 8,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricBox: {
    flexBasis: '48%',
    backgroundColor: AppTheme.cardInnerBg,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
  },
  metricLabel: {
    fontSize: 11,
    color: AppTheme.textSecondary,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
    color: AppTheme.textPrimary,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: AppTheme.btnBlack,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  cameraTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
  },
  cameraTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  cameraCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  targetFrame: {
    width: width * 0.75,
    height: width * 0.75,
    alignSelf: 'center',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  frameCorner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#FFF',
  },
  fTL: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 },
  fTR: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 },
  fBL: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 },
  fBR: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 },
  targetHint: {
    color: '#FFF',
    fontSize: 13,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
  },
  cameraBottomBar: {
    alignItems: 'center',
    marginBottom: 30,
  },
  shutterBtn: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
  },
  cameraManualFallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: AppTheme.btnBlack,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  cameraManualFallbackText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  mealTypeSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  mealTypeChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: AppTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    alignItems: 'center',
  },
  mealTypeChipActive: {
    backgroundColor: AppTheme.btnBlack,
    borderColor: AppTheme.btnBlack,
  },
  mealTypeChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: AppTheme.textSecondary,
  },
  mealTypeChipTextActive: {
    color: '#FFF',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: AppTheme.textPrimary,
    marginTop: 8,
    marginBottom: 4,
  },
  modalTextInput: {
    backgroundColor: AppTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: AppTheme.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: AppTheme.textPrimary,
  },
  saveMealBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: AppTheme.btnBlack,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 18,
  },
  saveMealBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
});