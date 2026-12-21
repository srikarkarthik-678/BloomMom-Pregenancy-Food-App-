import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Platform,
  StatusBar as RNStatusBar,
} from 'react-native';
import {
  Users,
  Search,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  MessageSquare,
  Baby,
  X,
  LogOut,
  PlusCircle,
  ClipboardCheck,
} from 'lucide-react-native';
import { useLanguage, LanguageSelectorBar } from './LanguageContext';

const MonochromeAdminTheme = {
  bg: '#FFFFFF',
  cardBg: '#FFFFFF',
  cardInnerBg: '#F8FAFC',
  cardBorder: '#E2E8F0',
  textPrimary: '#000000',
  textSecondary: '#52525B',
  textMuted: '#A1A1AA',
  primaryBlack: '#000000',
  charcoal: '#18181B',
  surfaceSoft: '#F4F4F5',
  borderStrong: '#D4D4D8',
};

export interface MotherRecord {
  id: string;
  name: string;
  age: number;
  week: number;
  trimester: number;
  edd: string;
  phone: string;
  villageWard: string;
  status: 'On Track' | 'Needs Follow-up' | 'High Risk';
  lastCheckIn: string;
  weeklyLogs: {
    week: number;
    weightKg: number;
    bp: string;
    hemoglobin: string;
    avgCalories: number;
    avgWaterL: number;
    ironFolateTaken: boolean;
    ashaNotes: string;
  }[];
}

const initialMothersData: MotherRecord[] = [
  {
    id: 'MOM-101',
    name: 'Sophia R',
    age: 26,
    week: 24,
    trimester: 2,
    edd: 'Mar 04, 2027',
    phone: '+91 98490 11223',
    villageWard: 'Ward 4 • Madhapur',
    status: 'On Track',
    lastCheckIn: 'Today, 9:15 AM',
    weeklyLogs: [
      {
        week: 24,
        weightKg: 63.5,
        bp: '116/74 mmHg',
        hemoglobin: '11.8 g/dL',
        avgCalories: 2210,
        avgWaterL: 2.8,
        ironFolateTaken: true,
        ashaNotes: 'Fetal movements active (12/hr). Iron & folic acid compliance 100%.',
      },
      {
        week: 23,
        weightKg: 63.0,
        bp: '118/76 mmHg',
        hemoglobin: '11.6 g/dL',
        avgCalories: 2150,
        avgWaterL: 2.6,
        ironFolateTaken: true,
        ashaNotes: 'Advised adding green leafy vegetables and soaked almonds.',
      },
    ],
  },
  {
    id: 'MOM-102',
    name: 'Ananya Sharma',
    age: 24,
    week: 31,
    trimester: 3,
    edd: 'Jan 14, 2027',
    phone: '+91 98490 44556',
    villageWard: 'Ward 2 • Kondapur',
    status: 'Needs Follow-up',
    lastCheckIn: '2 days ago',
    weeklyLogs: [
      {
        week: 31,
        weightKg: 68.2,
        bp: '128/84 mmHg',
        hemoglobin: '10.4 g/dL',
        avgCalories: 1850,
        avgWaterL: 1.9,
        ironFolateTaken: false,
        ashaNotes: 'Mild anemia noted; missed 2 IFA tablets. Scheduled home visit tomorrow.',
      },
    ],
  },
  {
    id: 'MOM-103',
    name: 'Lakshmi Devi',
    age: 29,
    week: 16,
    trimester: 2,
    edd: 'Apr 28, 2027',
    phone: '+91 98490 77889',
    villageWard: 'Ward 4 • Madhapur',
    status: 'On Track',
    lastCheckIn: 'Yesterday',
    weeklyLogs: [
      {
        week: 16,
        weightKg: 56.4,
        bp: '112/70 mmHg',
        hemoglobin: '12.1 g/dL',
        avgCalories: 2050,
        avgWaterL: 2.7,
        ironFolateTaken: true,
        ashaNotes: 'TT-1 vaccination completed at Anganwadi center.',
      },
    ],
  },
];

interface AshaAdminScreenProps {
  ashaName?: string;
  onSignOut: () => void;
}

export function AshaAdminScreen({
  ashaName = 'Sunita Kumari (ASHA ID: #4092)',
  onSignOut,
}: AshaAdminScreenProps) {
  const { t } = useLanguage();

  const [mothers, setMothers] = useState<MotherRecord[]>(initialMothersData);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'All' | 'On Track' | 'Needs Follow-up'>('All');
  const [selectedMother, setSelectedMother] = useState<MotherRecord | null>(null);

  // Weekly Record Entry State
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [newBp, setNewBp] = useState('');
  const [newHb, setNewHb] = useState('');
  const [newNote, setNewNote] = useState('');

  const filterLabels: Record<'All' | 'On Track' | 'Needs Follow-up', string> = {
    All: t.filterAll,
    'On Track': t.onTrack,
    'Needs Follow-up': t.filterNeedsFollowUp,
  };

  const filteredMothers = mothers.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.villageWard.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'All' || m.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleSaveWeeklyRecord = () => {
    if (!selectedMother || !newWeight || !newBp) {
      Alert.alert('Missing Details', 'Please enter at least Weight and Blood Pressure.');
      return;
    }

    const nextWeek = selectedMother.week + 1;
    const updatedRecord = {
      week: nextWeek,
      weightKg: parseFloat(newWeight) || selectedMother.weeklyLogs[0].weightKg,
      bp: newBp,
      hemoglobin: newHb || selectedMother.weeklyLogs[0].hemoglobin,
      avgCalories: 2250,
      avgWaterL: 2.8,
      ironFolateTaken: true,
      ashaNotes: newNote || 'Routine weekly ASHA checkup recorded.',
    };

    const updatedList = mothers.map((m) => {
      if (m.id === selectedMother.id) {
        const updatedMom: MotherRecord = {
          ...m,
          week: nextWeek,
          lastCheckIn: 'Just now',
          status: 'On Track',
          weeklyLogs: [updatedRecord, ...m.weeklyLogs],
        };
        setSelectedMother(updatedMom);
        return updatedMom;
      }
      return m;
    });

    setMothers(updatedList);
    setNewWeight('');
    setNewBp('');
    setNewHb('');
    setNewNote('');
    setIsLogModalOpen(false);
    Alert.alert('Record Saved', `Week ${nextWeek} prenatal vitals logged for ${selectedMother.name}.`);
  };

  const handleCoordinate = (mother: MotherRecord, method: 'Call' | 'Message') => {
    Alert.alert(
      `${method} Parent`,
      method === 'Call'
        ? `Initiating ASHA helpline call to ${mother.name} (${mother.phone})...`
        : `Sending weekly nutrition & IFA reminder SMS to ${mother.name} (${mother.phone}).`
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* TOP MONOCHROME ADMIN HEADER */}
      <View style={styles.topHeader}>
        <View style={styles.headerLeft}>
          <View style={styles.adminBadgeIcon}>
            <Users size={18} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.headerTitle}>{t.ashaPortalTitle}</Text>
            <Text style={styles.headerSub}>{ashaName}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutIconBtn} onPress={onSignOut}>
          <LogOut size={18} color="#000000" />
        </TouchableOpacity>
      </View>

      {/* MONOCHROME LANGUAGE SWITCHER BAR (ENGLISH / HINDI / TELUGU) */}
      <View style={styles.languageBarRow}>
        <LanguageSelectorBar variant="monochrome" />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* SUMMARY OVERVIEW CARDS */}
        <View style={styles.overviewRow}>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewVal}>{mothers.length}</Text>
            <Text style={styles.overviewLabel}>{t.assignedMothers}</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewVal}>
              {mothers.filter((m) => m.status === 'On Track').length}
            </Text>
            <Text style={styles.overviewLabel}>{t.onTrack}</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewVal}>
              {mothers.filter((m) => m.status === 'Needs Follow-up').length}
            </Text>
            <Text style={styles.overviewLabel}>{t.followUps}</Text>
          </View>
        </View>

        {/* SEARCH & FILTER */}
        <View style={styles.searchBox}>
          <Search size={16} color={MonochromeAdminTheme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t.searchPlaceholder}
            placeholderTextColor={MonochromeAdminTheme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.filterRow}>
          {(['All', 'On Track', 'Needs Follow-up'] as const).map((status) => {
            const active = filterStatus === status;
            return (
              <TouchableOpacity
                key={status}
                style={[styles.filterPill, active && styles.filterPillActive]}
                onPress={() => setFilterStatus(status)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {filterLabels[status]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* PARENT LIST */}
        <Text style={styles.sectionHeading}>{t.registeredParents}</Text>

        {filteredMothers.map((mother) => {
          const isFollowUp = mother.status === 'Needs Follow-up';
          return (
            <TouchableOpacity
              key={mother.id}
              style={styles.motherCard}
              activeOpacity={0.8}
              onPress={() => setSelectedMother(mother)}
            >
              <View style={styles.motherTopRow}>
                <View style={styles.motherAvatar}>
                  <Text style={styles.motherAvatarText}>{mother.name.charAt(0)}</Text>
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.nameStatusRow}>
                    <Text style={styles.motherName}>{mother.name}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        isFollowUp ? styles.statusInverted : styles.statusOutline,
                      ]}
                    >
                      {isFollowUp ? (
                        <AlertTriangle size={11} color="#FFFFFF" />
                      ) : (
                        <CheckCircle2 size={11} color="#000000" />
                      )}
                      <Text
                        style={[
                          styles.statusBadgeText,
                          { color: isFollowUp ? '#FFFFFF' : '#000000' },
                        ]}
                      >
                        {isFollowUp ? t.filterNeedsFollowUp : t.onTrack}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.motherMeta}>
                    {mother.id} • {mother.villageWard}
                  </Text>
                  <Text style={styles.motherWeekInfo}>
                    Week {mother.week} (Trimester {mother.trimester}) • EDD: {mother.edd}
                  </Text>
                </View>
              </View>

              {/* QUICK COORDINATION ACTIONS */}
              <View style={styles.cardFooterActions}>
                <TouchableOpacity
                  style={styles.coordBtn}
                  onPress={() => handleCoordinate(mother, 'Call')}
                >
                  <PhoneCall size={14} color="#000000" />
                  <Text style={styles.coordBtnText}>{t.callBtn}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.coordBtn}
                  onPress={() => handleCoordinate(mother, 'Message')}
                >
                  <MessageSquare size={14} color="#000000" />
                  <Text style={styles.coordBtnText}>{t.remindBtn}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.inspectBtn}
                  onPress={() => setSelectedMother(mother)}
                >
                  <ClipboardCheck size={14} color="#FFFFFF" />
                  <Text style={styles.inspectBtnText}>{t.weeklyLogsBtn}</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* PARENT DETAIL & WEEKLY RECORDING MODAL */}
      <Modal visible={!!selectedMother} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.detailSheet}>
            {selectedMother && (
              <>
                <View style={styles.detailHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailSuper}>
                      {selectedMother.id} • {selectedMother.villageWard}
                    </Text>
                    <Text style={styles.detailTitle}>{selectedMother.name}</Text>
                    <Text style={styles.detailSub}>
                      Age {selectedMother.age} • Week {selectedMother.week} • {selectedMother.phone}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={() => setSelectedMother(null)}
                  >
                    <X size={20} color="#000000" />
                  </TouchableOpacity>
                </View>

                {/* ADD NEW WEEKLY LOG BUTTON */}
                <TouchableOpacity
                  style={styles.addWeeklyRecordBtn}
                  onPress={() => setIsLogModalOpen(true)}
                >
                  <PlusCircle size={18} color="#FFFFFF" />
                  <Text style={styles.addWeeklyRecordText}>
                    {t.recordCheckupBtn} (W{selectedMother.week + 1})
                  </Text>
                </TouchableOpacity>

                <Text style={styles.historyHeading}>{t.weeklyHistoryTitle}</Text>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                  {selectedMother.weeklyLogs.map((log) => (
                    <View key={log.week} style={styles.weekLogCard}>
                      <View style={styles.weekLogTop}>
                        <View style={styles.weekTag}>
                          <Baby size={14} color="#000000" />
                          <Text style={styles.weekTagText}>
                            {t.weekRecord} #{log.week}
                          </Text>
                        </View>
                        <Text style={styles.ifaBadge}>
                          {log.ironFolateTaken ? 'IFA: Taken' : 'IFA: Missed'}
                        </Text>
                      </View>

                      <View style={styles.vitalsGrid}>
                        <View style={styles.vitalCell}>
                          <Text style={styles.vitalLabel}>{t.weight}</Text>
                          <Text style={styles.vitalValue}>{log.weightKg} kg</Text>
                        </View>
                        <View style={styles.vitalCell}>
                          <Text style={styles.vitalLabel}>{t.bloodPressure}</Text>
                          <Text style={styles.vitalValue}>{log.bp}</Text>
                        </View>
                        <View style={styles.vitalCell}>
                          <Text style={styles.vitalLabel}>{t.hemoglobin}</Text>
                          <Text style={styles.vitalValue}>{log.hemoglobin}</Text>
                        </View>
                        <View style={styles.vitalCell}>
                          <Text style={styles.vitalLabel}>{t.avgIntake}</Text>
                          <Text style={styles.vitalValue}>
                            {log.avgCalories} kcal / {log.avgWaterL}L
                          </Text>
                        </View>
                      </View>

                      <View style={styles.notesBox}>
                        <Text style={styles.notesLabel}>{t.ashaNoteLabel}</Text>
                        <Text style={styles.notesBody}>{log.ashaNotes}</Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* NEW WEEKLY LOG ENTRY MODAL */}
      <Modal visible={isLogModalOpen} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.formSheet}>
            <View style={styles.detailHeader}>
              <Text style={styles.detailTitle}>
                {t.weekRecord} #{selectedMother ? selectedMother.week + 1 : ''}
              </Text>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setIsLogModalOpen(false)}
              >
                <X size={20} color="#000000" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>{t.weight} (kg) *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 64.0"
              placeholderTextColor={MonochromeAdminTheme.textMuted}
              keyboardType="numeric"
              value={newWeight}
              onChangeText={setNewWeight}
            />

            <Text style={styles.inputLabel}>{t.bloodPressure} (mmHg) *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 118/76 mmHg"
              placeholderTextColor={MonochromeAdminTheme.textMuted}
              value={newBp}
              onChangeText={setNewBp}
            />

            <Text style={styles.inputLabel}>{t.hemoglobin} (g/dL)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 11.9 g/dL"
              placeholderTextColor={MonochromeAdminTheme.textMuted}
              value={newHb}
              onChangeText={setNewHb}
            />

            <Text style={styles.inputLabel}>{t.ashaNoteLabel}</Text>
            <TextInput
              style={[styles.textInput, { height: 70, textAlignVertical: 'top' }]}
              placeholder="Enter fetal movement notes, iron tablet distribution, or diet advice..."
              placeholderTextColor={MonochromeAdminTheme.textMuted}
              multiline
              value={newNote}
              onChangeText={setNewNote}
            />

            <TouchableOpacity style={styles.saveRecordBtn} onPress={handleSaveWeeklyRecord}>
              <Text style={styles.saveRecordBtnText}>{t.saveWeeklyRecord}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: MonochromeAdminTheme.bg,
    paddingTop: Platform.OS === 'android' ? (RNStatusBar.currentHeight || 28) + 8 : 0,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: MonochromeAdminTheme.bg,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  adminBadgeIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: MonochromeAdminTheme.primaryBlack,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
  },
  headerSub: {
    fontSize: 11,
    color: MonochromeAdminTheme.textSecondary,
    fontWeight: '600',
  },
  logoutIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: MonochromeAdminTheme.surfaceSoft,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageBarRow: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: MonochromeAdminTheme.cardBorder,
    backgroundColor: MonochromeAdminTheme.bg,
  },
  scroll: {
    padding: 16,
    paddingBottom: 60,
    gap: 14,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 10,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: MonochromeAdminTheme.cardBg,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
  },
  overviewVal: {
    fontSize: 22,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
  },
  overviewLabel: {
    fontSize: 11,
    color: MonochromeAdminTheme.textSecondary,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: MonochromeAdminTheme.cardInnerBg,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: MonochromeAdminTheme.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: MonochromeAdminTheme.cardBg,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
  },
  filterPillActive: {
    backgroundColor: MonochromeAdminTheme.primaryBlack,
    borderColor: MonochromeAdminTheme.primaryBlack,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: MonochromeAdminTheme.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
    marginTop: 4,
  },
  motherCard: {
    backgroundColor: MonochromeAdminTheme.cardBg,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
    gap: 14,
  },
  motherTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  motherAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: MonochromeAdminTheme.surfaceSoft,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  motherAvatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: MonochromeAdminTheme.primaryBlack,
  },
  nameStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  motherName: {
    fontSize: 16,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  statusOutline: {
    backgroundColor: '#FFFFFF',
    borderColor: '#000000',
  },
  statusInverted: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  motherMeta: {
    fontSize: 12,
    color: MonochromeAdminTheme.textSecondary,
    marginTop: 2,
  },
  motherWeekInfo: {
    fontSize: 12,
    fontWeight: '700',
    color: MonochromeAdminTheme.textPrimary,
    marginTop: 3,
  },
  cardFooterActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F4F4F5',
  },
  coordBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#000000',
  },
  coordBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000000',
  },
  inspectBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#000000',
  },
  inspectBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  detailSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    padding: 22,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  detailSuper: {
    fontSize: 11,
    fontWeight: '700',
    color: MonochromeAdminTheme.textSecondary,
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
    marginTop: 2,
  },
  detailSub: {
    fontSize: 12,
    color: MonochromeAdminTheme.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: MonochromeAdminTheme.surfaceSoft,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addWeeklyRecordBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#000000',
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 16,
  },
  addWeeklyRecordText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  historyHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
    marginBottom: 10,
  },
  weekLogCard: {
    backgroundColor: MonochromeAdminTheme.cardInnerBg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
    marginBottom: 12,
    gap: 10,
  },
  weekLogTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weekTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  weekTagText: {
    fontSize: 13,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
  },
  ifaBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000000',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#000000',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vitalCell: {
    flexBasis: '48%',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.cardBorder,
  },
  vitalLabel: {
    fontSize: 10,
    color: MonochromeAdminTheme.textSecondary,
  },
  vitalValue: {
    fontSize: 13,
    fontWeight: '800',
    color: MonochromeAdminTheme.textPrimary,
    marginTop: 2,
  },
  notesBox: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
  },
  notesLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: MonochromeAdminTheme.textSecondary,
  },
  notesBody: {
    fontSize: 12,
    color: MonochromeAdminTheme.textPrimary,
    marginTop: 3,
    lineHeight: 17,
  },
  formSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    paddingBottom: 34,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: MonochromeAdminTheme.textPrimary,
    marginTop: 10,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: MonochromeAdminTheme.cardInnerBg,
    borderWidth: 1,
    borderColor: MonochromeAdminTheme.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: MonochromeAdminTheme.textPrimary,
  },
  saveRecordBtn: {
    backgroundColor: '#000000',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  saveRecordBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});