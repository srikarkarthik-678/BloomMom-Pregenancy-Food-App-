import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  Plus,
  Flame,
  Droplets,
  Stethoscope,
  Pill,
  X,
  Check,
} from 'lucide-react-native';
import { useLanguage, Language } from './LanguageContext';

const RoseTheme = {
  bg: '#FDF2F8',
  cardBg: '#FFFFFF',
  cardBorder: '#FBCFE8',
  cardInnerBg: '#FFF5F9',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  primary: '#BE185D',
  dark: '#9D174D',
  soft: '#FCE7F3',
  border: '#F9A8D4',
  primaryBlue: '#2563EB',
  calorieAmber: '#EA580C',
};

interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  titleHi?: string;
  titleTe?: string;
  category: 'Nutrition' | 'Hydration' | 'Checkup' | 'Supplement';
  status: 'completed' | 'upcoming';
  detail: string;
  detailHi?: string;
  detailTe?: string;
}

const initialWeekDays = [
  { key: '2026-12-13', dayShort: { en: 'Sun', hi: 'रवि', te: 'ఆది' }, dateNum: '13', calories: 2210, water: '2.8 L', score: '92%' },
  { key: '2026-12-14', dayShort: { en: 'Mon', hi: 'सोम', te: 'సోమ' }, dateNum: '14', calories: 2340, water: '3.0 L', score: '96%' },
  { key: '2026-12-15', dayShort: { en: 'Tue', hi: 'मंगल', te: 'మంగళ' }, dateNum: '15', calories: 2290, water: '2.5 L', score: '90%' },
  { key: '2026-12-16', dayShort: { en: 'Wed', hi: 'बुध', te: 'బుధ' }, dateNum: '16', calories: 1480, water: '2.3 L', score: '88%' },
  { key: '2026-12-17', dayShort: { en: 'Thu', hi: 'गुरु', te: 'గురు' }, dateNum: '17', calories: 0, water: '0.0 L', score: '--' },
  { key: '2026-12-18', dayShort: { en: 'Fri', hi: 'शुक्र', te: 'శుక్ర' }, dateNum: '18', calories: 0, water: '0.0 L', score: '--' },
  { key: '2026-12-19', dayShort: { en: 'Sat', hi: 'शनि', te: 'శని' }, dateNum: '19', calories: 0, water: '0.0 L', score: '--' },
];

const initialEventsByDate: Record<string, TimelineEvent[]> = {
  '2026-12-16': [
    {
      id: 'ev-1',
      time: '08:30 AM',
      title: 'Iron & Folate Rich Prenatal Breakfast',
      titleHi: 'आयरन और फोलेट युक्त प्रसवपूर्व नाश्ता',
      titleTe: 'ఐరన్ & ఫోలేట్ అధికంగా ఉన్న అల్పాహారం',
      category: 'Nutrition',
      status: 'completed',
      detail: 'Spinach omelette, chia pudding & walnuts (420 kcal)',
      detailHi: 'पालक ऑमलेट, चिया पुडिंग और अखरोट (420 kcal)',
      detailTe: 'పాలకూర ఆమ్లెట్, చియా పుడ్డింగ్ & వాల్‌నట్స్ (420 kcal)',
    },
    {
      id: 'ev-2',
      time: '11:00 AM',
      title: 'Mid-Morning Hydration Checkpoint',
      titleHi: 'सुबह का जल सेवन (हाइड्रेशन) लक्ष्य',
      titleTe: 'ఉదయం నీటి వినియోగ తనిఖీ',
      category: 'Hydration',
      status: 'completed',
      detail: '1.25 L completed toward 3.0 L daily target',
      detailHi: '3.0 लीटर दैनिक लक्ष्य में से 1.25 लीटर पूर्ण',
      detailTe: '3.0 లీటర్ల రోజువారీ లక్ష్యంలో 1.25 లీటర్లు పూర్తయింది',
    },
    {
      id: 'ev-3',
      time: '01:15 PM',
      title: 'Balanced Protein & Lentil Lunch',
      titleHi: 'संतुलित प्रोटीन और दाल दोपहर का भोजन',
      titleTe: 'సమతుల్య ప్రోటీన్ & పప్పు మధ్యాహ్న భోజనం',
      category: 'Nutrition',
      status: 'completed',
      detail: 'Quinoa bowl with lentils & steamed greens (580 kcal)',
      detailHi: 'दाल और उबली हरी सब्जियों के साथ क्विनोआ बाउल (580 kcal)',
      detailTe: 'పప్పు & ఆకుకూరలతో క్వినోవా బౌల్ (580 kcal)',
    },
    {
      id: 'ev-4',
      time: '05:30 PM',
      title: 'ASHA Worker Weekly Vitals Visit',
      titleHi: 'आशा कार्यकर्ता साप्ताहिक स्वास्थ्य जांच',
      titleTe: 'ఆశా వర్కర్ వారపు ఆరోగ్య తనిఖీ',
      category: 'Checkup',
      status: 'upcoming',
      detail: 'Blood pressure, weight & fetal kick count review',
      detailHi: 'रक्तचाप (BP), वजन और शिशु की हलचल की समीक्षा',
      detailTe: 'రక్తపోటు (BP), బరువు & శిశువు కదలికల సమీక్ష',
    },
    {
      id: 'ev-5',
      time: '08:30 PM',
      title: 'Elemental Iron + Folic Acid (IFA) Tablet',
      titleHi: 'आयरन और फोलिक एसिड (IFA) की गोली',
      titleTe: 'ఐరన్ + ఫోలిక్ యాసిడ్ (IFA) మాత్ర',
      category: 'Supplement',
      status: 'upcoming',
      detail: 'Take with vitamin C / citrus water after dinner',
      detailHi: 'रात के खाने के बाद नींबू पानी / विटामिन C के साथ लें',
      detailTe: 'రాత్రి భోజనం తర్వాత నిమ్మరసం / విటమిన్ C తో తీసుకోండి',
    },
  ],
  '2026-12-15': [
    {
      id: 'ev-15-1',
      time: '09:00 AM',
      title: 'Ragi Malt & Almond Breakfast',
      titleHi: 'रागी माल्ट और बादाम का नाश्ता',
      titleTe: 'రాగి మాల్ట్ & బాదం అల్పాహారం',
      category: 'Nutrition',
      status: 'completed',
      detail: 'High calcium & natural iron breakfast (450 kcal)',
      detailHi: 'उच्च कैल्शियम और प्राकृतिक आयरन युक्त नाश्ता (450 kcal)',
      detailTe: 'అధిక కాల్షియం & సహజ ఐరన్ అల్పాహారం (450 kcal)',
    },
    {
      id: 'ev-15-2',
      time: '04:00 PM',
      title: 'Trimester 2 Ultrasound Follow-up',
      titleHi: 'दूसरी तिमाही अल्ट्रासाउंड फॉलो-अप',
      titleTe: 'రెండవ త్రైమాసికం అల్ట్రాసౌండ్ ఫాలో-అప్',
      category: 'Checkup',
      status: 'completed',
      detail: 'Fetal heart rate 144 bpm • AFI 14 cm (Normal)',
      detailHi: 'भ्रूण हृदय गति 144 bpm • AFI 14 सेमी (सामान्य)',
      detailTe: 'శిశువు హృదయ స్పందన 144 bpm • AFI 14 సెం.మీ (సాధారణం)',
    },
  ],
};

export function CalendarScreen() {
  const { t, language } = useLanguage();
  const [selectedDateKey, setSelectedDateKey] = useState('2026-12-16');
  const [eventsMap, setEventsMap] = useState<Record<string, TimelineEvent[]>>(initialEventsByDate);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Log Form States
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('06:00 PM');
  const [newDetail, setNewDetail] = useState('');
  const [newCategory, setNewCategory] = useState<TimelineEvent['category']>('Checkup');

  const activeDaySummary =
    initialWeekDays.find((d) => d.key === selectedDateKey) || initialWeekDays[3];
  const dayEvents = eventsMap[selectedDateKey] || [];

  const monthHeaderByLang: Record<Language, string> = {
    en: 'December 2026',
    hi: 'दिसंबर 2026',
    te: 'డిసెంబర్ 2026',
  };

  const getLocalizedEventTitle = (ev: TimelineEvent) => {
    if (language === 'hi' && ev.titleHi) return ev.titleHi;
    if (language === 'te' && ev.titleTe) return ev.titleTe;
    return ev.title;
  };

  const getLocalizedEventDetail = (ev: TimelineEvent) => {
    if (language === 'hi' && ev.detailHi) return ev.detailHi;
    if (language === 'te' && ev.detailTe) return ev.detailTe;
    return ev.detail;
  };

  const getCategoryVisuals = (cat: TimelineEvent['category']) => {
    switch (cat) {
      case 'Nutrition':
        return { icon: Flame, color: RoseTheme.calorieAmber };
      case 'Hydration':
        return { icon: Droplets, color: RoseTheme.primaryBlue };
      case 'Checkup':
        return { icon: Stethoscope, color: RoseTheme.primary };
      case 'Supplement':
        return { icon: Pill, color: '#7C3AED' };
    }
  };

  const handleToggleEventStatus = (eventId: string) => {
    setEventsMap((prev) => {
      const list = prev[selectedDateKey] || [];
      return {
        ...prev,
        [selectedDateKey]: list.map((ev) =>
          ev.id === eventId
            ? { ...ev, status: ev.status === 'completed' ? 'upcoming' : 'completed' }
            : ev
        ),
      };
    });
  };

  const handleAddEvent = () => {
    if (!newTitle.trim()) return;
    const created: TimelineEvent = {
      id: `ev-${Date.now()}`,
      time: newTime.trim() || '06:00 PM',
      title: newTitle.trim(),
      category: newCategory,
      status: 'upcoming',
      detail: newDetail.trim() || 'Scheduled prenatal reminder',
    };

    setEventsMap((prev) => ({
      ...prev,
      [selectedDateKey]: [created, ...(prev[selectedDateKey] || [])],
    }));

    setNewTitle('');
    setNewDetail('');
    setIsAddModalOpen(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>{t.scheduleHistoryTitle}</Text>
            <Text style={styles.headerSub}>{t.scheduleHistorySub}</Text>
          </View>
          <TouchableOpacity
            style={styles.addLogBtn}
            activeOpacity={0.85}
            onPress={() => setIsAddModalOpen(true)}
          >
            <Plus size={15} color="#FFFFFF" />
            <Text style={styles.addLogBtnText}>{t.addLogBtn}</Text>
          </TouchableOpacity>
        </View>

        {/* HORIZONTAL 7-DAY DATE SELECTOR */}
        <View style={styles.weekStripCard}>
          <View style={styles.monthHeaderRow}>
            <CalendarIcon size={14} color={RoseTheme.primary} />
            <Text style={styles.monthLabel}>
              {monthHeaderByLang[language]} • {t.week24}
            </Text>
          </View>
          <View style={styles.daysRow}>
            {initialWeekDays.map((day) => {
              const isSelected = day.key === selectedDateKey;
              return (
                <TouchableOpacity
                  key={day.key}
                  style={[styles.dayPill, isSelected && styles.dayPillSelected]}
                  onPress={() => setSelectedDateKey(day.key)}
                >
                  <Text
                    style={[
                      styles.dayShortText,
                      isSelected && styles.dayTextSelected,
                    ]}
                  >
                    {day.dayShort[language]}
                  </Text>
                  <Text
                    style={[
                      styles.dateNumText,
                      isSelected && styles.dayTextSelected,
                    ]}
                  >
                    {day.dateNum}
                  </Text>
                  <View
                    style={[
                      styles.activityDot,
                      {
                        backgroundColor: isSelected
                          ? '#FFFFFF'
                          : day.calories > 0
                          ? RoseTheme.primary
                          : 'transparent',
                      },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* DAILY INTAKE & VITALITY SUMMARY CARD */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryCardTitle}>{t.dailyIntakeVitality}</Text>
          <View style={styles.summaryMetricsRow}>
            <View style={styles.summaryMetricBox}>
              <Text style={styles.summaryMetricLabel}>{t.calories}</Text>
              <Text style={[styles.summaryMetricVal, { color: RoseTheme.calorieAmber }]}>
                {activeDaySummary.calories > 0
                  ? `${activeDaySummary.calories.toLocaleString()} kcal`
                  : '--'}
              </Text>
            </View>

            <View style={styles.summaryMetricBox}>
              <Text style={styles.summaryMetricLabel}>{t.water}</Text>
              <Text style={[styles.summaryMetricVal, { color: RoseTheme.primaryBlue }]}>
                {activeDaySummary.water}
              </Text>
            </View>

            <View style={styles.summaryMetricBox}>
              <Text style={styles.summaryMetricLabel}>{t.healthScoreLabel}</Text>
              <Text style={[styles.summaryMetricVal, { color: RoseTheme.primary }]}>
                {activeDaySummary.score}
              </Text>
            </View>
          </View>
        </View>

        {/* DAY'S TIMELINE & REMINDERS */}
        <View style={styles.timelineHeaderRow}>
          <Text style={styles.timelineSectionTitle}>{t.daysTimelineTitle}</Text>
          <Text style={styles.timelineCount}>
            {dayEvents.length} {t.mealsLoggedLabel}
          </Text>
        </View>

        {dayEvents.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>{t.noEventsLogged}</Text>
          </View>
        ) : (
          dayEvents.map((item) => {
            const { icon: IconComp, color } = getCategoryVisuals(item.category);
            const isCompleted = item.status === 'completed';

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.eventCard}
                activeOpacity={0.8}
                onPress={() => handleToggleEventStatus(item.id)}
              >
                <View style={[styles.eventIconCircle, { backgroundColor: color + '18' }]}>
                  <IconComp size={18} color={color} />
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.eventTopMeta}>
                    <View style={styles.timeBadge}>
                      <Clock size={11} color={RoseTheme.textSecondary} />
                      <Text style={styles.timeText}>{item.time}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        isCompleted ? styles.statusCompleted : styles.statusUpcoming,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          { color: isCompleted ? RoseTheme.dark : RoseTheme.textSecondary },
                        ]}
                      >
                        {isCompleted ? t.completedStatus : t.upcomingStatus}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.eventTitle}>{getLocalizedEventTitle(item)}</Text>
                  <Text style={styles.eventDetail}>{getLocalizedEventDetail(item)}</Text>
                </View>

                <CheckCircle2
                  size={20}
                  color={isCompleted ? RoseTheme.primary : '#F9A8D4'}
                />
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* ADD SCHEDULED ACTIVITY / LOG MODAL */}
      <Modal visible={isAddModalOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.scheduleActivityTitle}</Text>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setIsAddModalOpen(false)}
              >
                <X size={20} color={RoseTheme.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.categoryRow}>
              {(['Checkup', 'Nutrition', 'Hydration', 'Supplement'] as const).map((cat) => {
                const active = newCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catChip, active && styles.catChipActive]}
                    onPress={() => setNewCategory(cat)}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        active && styles.catChipTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.inputLabel}>Activity / Reminder Title *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Evening Calcium Tablet or ASHA Checkup"
              placeholderTextColor={RoseTheme.textMuted}
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Text style={styles.inputLabel}>Time</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 06:00 PM"
              placeholderTextColor={RoseTheme.textMuted}
              value={newTime}
              onChangeText={setNewTime}
            />

            <Text style={styles.inputLabel}>Notes / Dosage Details</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 500 mg Calcium + Vitamin D3"
              placeholderTextColor={RoseTheme.textMuted}
              value={newDetail}
              onChangeText={setNewDetail}
            />

            <TouchableOpacity
              style={styles.saveBtn}
              activeOpacity={0.85}
              onPress={handleAddEvent}
            >
              <Check size={18} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>{t.addLogBtn}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RoseTheme.bg,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 110,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12,
    color: RoseTheme.textSecondary,
    marginTop: 2,
  },
  addLogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: RoseTheme.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
  },
  addLogBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  weekStripCard: {
    backgroundColor: RoseTheme.cardBg,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
    shadowColor: RoseTheme.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  monthHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  monthLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: RoseTheme.textPrimary,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: RoseTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  dayPillSelected: {
    backgroundColor: RoseTheme.primary,
    borderColor: RoseTheme.primary,
  },
  dayShortText: {
    fontSize: 11,
    fontWeight: '600',
    color: RoseTheme.textSecondary,
  },
  dateNumText: {
    fontSize: 15,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
    marginTop: 3,
  },
  dayTextSelected: {
    color: '#FFFFFF',
  },
  activityDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: RoseTheme.cardBg,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  summaryCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
    marginBottom: 10,
  },
  summaryMetricsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  summaryMetricBox: {
    flex: 1,
    backgroundColor: RoseTheme.cardInnerBg,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  summaryMetricLabel: {
    fontSize: 11,
    color: RoseTheme.textSecondary,
    fontWeight: '600',
  },
  summaryMetricVal: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 3,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  timelineSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
  },
  timelineCount: {
    fontSize: 11,
    fontWeight: '600',
    color: RoseTheme.textSecondary,
  },
  emptyBox: {
    backgroundColor: RoseTheme.cardInnerBg,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  emptyText: {
    fontSize: 13,
    color: RoseTheme.textSecondary,
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RoseTheme.cardBg,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  eventIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 11,
    fontWeight: '600',
    color: RoseTheme.textSecondary,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusCompleted: {
    backgroundColor: RoseTheme.soft,
    borderWidth: 1,
    borderColor: RoseTheme.border,
  },
  statusUpcoming: {
    backgroundColor: RoseTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: RoseTheme.textPrimary,
  },
  eventDetail: {
    fontSize: 12,
    color: RoseTheme.textSecondary,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: RoseTheme.textPrimary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: RoseTheme.cardInnerBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  catChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: RoseTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
    alignItems: 'center',
  },
  catChipActive: {
    backgroundColor: RoseTheme.primary,
    borderColor: RoseTheme.primary,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: RoseTheme.textSecondary,
  },
  catChipTextActive: {
    color: '#FFFFFF',
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: RoseTheme.textPrimary,
    marginTop: 8,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: RoseTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: RoseTheme.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: RoseTheme.textPrimary,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: RoseTheme.primary,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 18,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});