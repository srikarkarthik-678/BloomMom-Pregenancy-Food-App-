import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import {
  ArrowLeft,
  User,
  Scale,
  Ruler,
  HeartPulse,
  Bell,
  Globe,
  Shield,
  LogOut,
  Check,
  ChevronRight,
  Baby,
  Droplets,
  Lock,
  HelpCircle,
} from 'lucide-react-native';
import { UserProfile } from './mockData';
import { useLanguage, Language } from './LanguageContext';

const ProSettingsTheme = {
  bg: '#F8FAFC',
  cardBg: '#FFFFFF',
  border: '#E2E8F0',
  divider: '#F1F5F9',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  accentPrimary: '#0F172A',
  accentBlue: '#2563EB',
  accentSoft: '#F1F5F9',
  danger: '#DC2626',
  dangerSoft: '#FEF2F2',
};

interface SettingsScreenProps {
  profile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onBack: () => void;
  onSignOut: () => void;
}

export function SettingsScreen({
  profile,
  onUpdateProfile,
  onBack,
  onSignOut,
}: SettingsScreenProps) {
  const { language, setLanguage, t } = useLanguage();

  // Editable Health & Biometric States
  const [nameInput, setNameInput] = useState(profile.name || 'Sophia R');
  const [weightInput, setWeightInput] = useState(String(profile.weight || '63.5'));
  const [heightInput, setHeightInput] = useState(String(profile.height || '165'));
  const [preWeightInput, setPreWeightInput] = useState('58.0');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [pregnancyWeek, setPregnancyWeek] = useState('24');

  // Notification & App Preferences States
  const [hydrationAlerts, setHydrationAlerts] = useState(true);
  const [ifaSupplementAlerts, setIfaSupplementAlerts] = useState(true);
  const [ashaSyncEnabled, setAshaSyncEnabled] = useState(true);
  const [biometricLock, setBiometricLock] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Live BMI Calculation
  const weightNum = parseFloat(weightInput) || 0;
  const heightM = (parseFloat(heightInput) || 0) / 100;
  const bmiValue =
    weightNum > 0 && heightM > 0 ? (weightNum / (heightM * heightM)).toFixed(1) : '--';

  const weightGain = (weightNum - (parseFloat(preWeightInput) || 0)).toFixed(1);

  const handleSaveChanges = () => {
    const parsedWeight = parseFloat(weightInput);
    const parsedHeight = parseFloat(heightInput);

    if (isNaN(parsedWeight) || parsedWeight < 30 || parsedWeight > 200) {
      Alert.alert('Invalid Weight', 'Please enter a valid weight between 30 kg and 200 kg.');
      return;
    }
    if (isNaN(parsedHeight) || parsedHeight < 100 || parsedHeight > 230) {
      Alert.alert('Invalid Height', 'Please enter a valid height between 100 cm and 230 cm.');
      return;
    }

    onUpdateProfile({
      name: nameInput.trim() || profile.name,
      weight: parsedWeight,
      height: parsedHeight,
    });

    setHasUnsavedChanges(false);
    Alert.alert(t.allChangesSavedBtn, t.settingsSubtitle);
  };

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const languagesList: { code: Language; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'EN' },
    { code: 'hi', label: 'हिन्दी', native: 'HI' },
    { code: 'te', label: 'తెలుగు', native: 'TE' },
  ];

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
    >
      {/* CLEAN SETTINGS TOP BAR (NO BLOOMMOM NAVBAR) */}
      <View style={styles.topHeaderRow}>
        <TouchableOpacity
          style={styles.backIconBtn}
          activeOpacity={0.75}
          onPress={onBack}
        >
          <ArrowLeft size={20} color={ProSettingsTheme.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.pageTitle}>{t.tabSettings}</Text>
          <Text style={styles.pageSubtitle}>{t.settingsSubtitle}</Text>
        </View>
      </View>

      {/* 1. ACCOUNT IDENTITY CARD */}
      <Text style={styles.sectionHeader}>{t.secAccountProfile}</Text>
      <View style={styles.card}>
        <View style={styles.profileTopRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>
              {(nameInput || 'S').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.profilePhone}>{profile.email}</Text>
            <View style={styles.verifiedTag}>
              <Shield size={12} color={ProSettingsTheme.accentBlue} />
              <Text style={styles.verifiedTagText}>{t.verifiedMaternalAccount}</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.inputRow}>
          <View style={styles.rowLabelGroup}>
            <User size={16} color={ProSettingsTheme.textSecondary} />
            <Text style={styles.rowLabel}>{t.displayNameLabel}</Text>
          </View>
          <TextInput
            style={styles.inlineInput}
            value={nameInput}
            onChangeText={(val) => {
              setNameInput(val);
              setHasUnsavedChanges(true);
            }}
            placeholder={t.displayNameLabel}
            placeholderTextColor={ProSettingsTheme.textMuted}
          />
        </View>
      </View>

      {/* 2. EDITABLE BODY MEASUREMENTS (WEIGHT & HEIGHT) */}
      <Text style={styles.sectionHeader}>{t.secBodyVitals}</Text>
      <View style={styles.card}>
        {/* Current Weight */}
        <View style={styles.inputRow}>
          <View style={styles.rowLabelGroup}>
            <Scale size={16} color={ProSettingsTheme.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t.currentWeight}</Text>
              <Text style={styles.rowHint}>{t.currentWeightHint}</Text>
            </View>
          </View>
          <View style={styles.unitInputWrap}>
            <TextInput
              style={styles.numericInput}
              keyboardType="decimal-pad"
              value={weightInput}
              onChangeText={(val) => {
                setWeightInput(val);
                setHasUnsavedChanges(true);
              }}
              maxLength={5}
            />
            <Text style={styles.unitSuffix}>kg</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Pre-Pregnancy Weight */}
        <View style={styles.inputRow}>
          <View style={styles.rowLabelGroup}>
            <Scale size={16} color={ProSettingsTheme.textMuted} />
            <Text style={styles.rowLabel}>{t.prePregnancy}</Text>
          </View>
          <View style={styles.unitInputWrap}>
            <TextInput
              style={styles.numericInput}
              keyboardType="decimal-pad"
              value={preWeightInput}
              onChangeText={(val) => {
                setPreWeightInput(val);
                setHasUnsavedChanges(true);
              }}
              maxLength={5}
            />
            <Text style={styles.unitSuffix}>kg</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Height */}
        <View style={styles.inputRow}>
          <View style={styles.rowLabelGroup}>
            <Ruler size={16} color={ProSettingsTheme.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t.heightLabel}</Text>
              <Text style={styles.rowHint}>{t.heightHint}</Text>
            </View>
          </View>
          <View style={styles.unitInputWrap}>
            <TextInput
              style={styles.numericInput}
              keyboardType="decimal-pad"
              value={heightInput}
              onChangeText={(val) => {
                setHeightInput(val);
                setHasUnsavedChanges(true);
              }}
              maxLength={5}
            />
            <Text style={styles.unitSuffix}>cm</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Gestational Week */}
        <View style={styles.inputRow}>
          <View style={styles.rowLabelGroup}>
            <Baby size={16} color={ProSettingsTheme.textSecondary} />
            <Text style={styles.rowLabel}>{t.gestationalWeekLabel}</Text>
          </View>
          <View style={styles.unitInputWrap}>
            <TextInput
              style={styles.numericInput}
              keyboardType="number-pad"
              value={pregnancyWeek}
              onChangeText={(val) => {
                setPregnancyWeek(val);
                setHasUnsavedChanges(true);
              }}
              maxLength={2}
            />
            <Text style={styles.unitSuffix}>wks</Text>
          </View>
        </View>

        {/* Computed Biometric Summary Strip */}
        <View style={styles.computedStrip}>
          <View style={styles.computedCell}>
            <Text style={styles.computedLabel}>{t.calculatedBmi}</Text>
            <Text style={styles.computedVal}>{bmiValue} kg/m²</Text>
          </View>
          <View style={styles.computedDivider} />
          <View style={styles.computedCell}>
            <Text style={styles.computedLabel}>{t.gestationalGain}</Text>
            <Text style={styles.computedVal}>
              {parseFloat(weightGain) >= 0 ? `+${weightGain}` : weightGain} kg
            </Text>
          </View>
        </View>

        {/* Blood Group Selector */}
        <View style={styles.bloodSection}>
          <View style={styles.rowLabelGroup}>
            <HeartPulse size={16} color={ProSettingsTheme.textSecondary} />
            <Text style={styles.rowLabel}>{t.bloodGroup}</Text>
          </View>
          <View style={styles.bloodChipsRow}>
            {bloodGroups.map((bg) => {
              const active = bloodGroup === bg;
              return (
                <TouchableOpacity
                  key={bg}
                  style={[styles.bloodChip, active && styles.bloodChipActive]}
                  onPress={() => {
                    setBloodGroup(bg);
                    setHasUnsavedChanges(true);
                  }}
                >
                  <Text
                    style={[
                      styles.bloodChipText,
                      active && styles.bloodChipTextActive,
                    ]}
                  >
                    {bg}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* SAVE METRICS BUTTON */}
      <TouchableOpacity
        style={[
          styles.savePrimaryBtn,
          !hasUnsavedChanges && styles.savePrimaryBtnSaved,
        ]}
        activeOpacity={0.85}
        onPress={handleSaveChanges}
      >
        <Check size={18} color="#FFFFFF" />
        <Text style={styles.savePrimaryBtnText}>
          {hasUnsavedChanges ? t.saveMeasurementsBtn : t.allChangesSavedBtn}
        </Text>
      </TouchableOpacity>

      {/* 3. LANGUAGE & REGION */}
      <Text style={styles.sectionHeader}>{t.secLanguageRegion}</Text>
      <View style={styles.card}>
        <View style={styles.rowLabelGroup}>
          <Globe size={16} color={ProSettingsTheme.textSecondary} />
          <Text style={styles.rowLabel}>{t.appDisplayLanguage}</Text>
        </View>
        <View style={styles.langSegmentRow}>
          {languagesList.map((item) => {
            const isSelected = language === item.code;
            return (
              <TouchableOpacity
                key={item.code}
                activeOpacity={0.8}
                style={[styles.langSegmentBtn, isSelected && styles.langSegmentBtnActive]}
                onPress={() => setLanguage(item.code)}
              >
                <Text
                  style={[
                    styles.langSegmentNative,
                    isSelected && styles.langSegmentTextActive,
                  ]}
                >
                  {item.label}
                </Text>
                <Text
                  style={[
                    styles.langSegmentSub,
                    isSelected && styles.langSegmentSubActive,
                  ]}
                >
                  {item.native}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 4. NOTIFICATIONS & CLINICAL SYNC */}
      <Text style={styles.sectionHeader}>{t.secRemindersPrivacy}</Text>
      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.rowLabelGroup}>
            <Droplets size={16} color={ProSettingsTheme.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t.hydrationRemindersTitle}</Text>
              <Text style={styles.rowHint}>{t.hydrationRemindersHint}</Text>
            </View>
          </View>
          <Switch
            value={hydrationAlerts}
            onValueChange={setHydrationAlerts}
            trackColor={{ false: '#CBD5E1', true: '#0F172A' }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.rowLabelGroup}>
            <Bell size={16} color={ProSettingsTheme.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t.ifaAlertsTitle}</Text>
              <Text style={styles.rowHint}>{t.ifaAlertsHint}</Text>
            </View>
          </View>
          <Switch
            value={ifaSupplementAlerts}
            onValueChange={setIfaSupplementAlerts}
            trackColor={{ false: '#CBD5E1', true: '#0F172A' }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.rowLabelGroup}>
            <Shield size={16} color={ProSettingsTheme.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t.ashaSyncTitle}</Text>
              <Text style={styles.rowHint}>{t.ashaSyncHint}</Text>
            </View>
          </View>
          <Switch
            value={ashaSyncEnabled}
            onValueChange={setAshaSyncEnabled}
            trackColor={{ false: '#CBD5E1', true: '#0F172A' }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.rowLabelGroup}>
            <Lock size={16} color={ProSettingsTheme.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t.appLockTitle}</Text>
              <Text style={styles.rowHint}>{t.appLockHint}</Text>
            </View>
          </View>
          <Switch
            value={biometricLock}
            onValueChange={setBiometricLock}
            trackColor={{ false: '#CBD5E1', true: '#0F172A' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* 5. SUPPORT & SIGN OUT */}
      <Text style={styles.sectionHeader}>{t.secSupportSession}</Text>
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.actionLinkRow}
          onPress={() =>
            Alert.alert(
              t.aboutGuidelinesTitle,
              'Version 1.0.0 • Maternal Nutrition & ASHA Monitoring System.'
            )
          }
        >
          <View style={styles.rowLabelGroup}>
            <HelpCircle size={16} color={ProSettingsTheme.textSecondary} />
            <Text style={styles.rowLabel}>{t.aboutGuidelinesTitle}</Text>
          </View>
          <ChevronRight size={18} color={ProSettingsTheme.textMuted} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.signOutButton}
        activeOpacity={0.8}
        onPress={onSignOut}
      >
        <LogOut size={18} color={ProSettingsTheme.danger} />
        <Text style={styles.signOutButtonText}>{t.signOutSwitch}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 90,
    backgroundColor: ProSettingsTheme.bg,
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  backIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ProSettingsTheme.cardBg,
    borderWidth: 1,
    borderColor: ProSettingsTheme.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: ProSettingsTheme.textPrimary,
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    fontSize: 12,
    color: ProSettingsTheme.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: ProSettingsTheme.textSecondary,
    letterSpacing: 0.7,
    marginTop: 14,
    marginBottom: 6,
    marginLeft: 4,
  },
  card: {
    backgroundColor: ProSettingsTheme.cardBg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: ProSettingsTheme.border,
  },
  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: ProSettingsTheme.accentPrimary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  profilePhone: {
    fontSize: 14,
    fontWeight: '700',
    color: ProSettingsTheme.textPrimary,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    backgroundColor: '#EFF6FF',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  verifiedTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: ProSettingsTheme.accentBlue,
  },
  divider: {
    height: 1,
    backgroundColor: ProSettingsTheme.divider,
    marginVertical: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rowLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: ProSettingsTheme.textPrimary,
  },
  rowHint: {
    fontSize: 11,
    color: ProSettingsTheme.textMuted,
    marginTop: 1,
  },
  inlineInput: {
    backgroundColor: ProSettingsTheme.accentSoft,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    fontSize: 14,
    fontWeight: '600',
    color: ProSettingsTheme.textPrimary,
    minWidth: 135,
    textAlign: 'right',
    borderWidth: 1,
    borderColor: ProSettingsTheme.border,
  },
  unitInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ProSettingsTheme.accentSoft,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: ProSettingsTheme.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  numericInput: {
    fontSize: 15,
    fontWeight: '700',
    color: ProSettingsTheme.textPrimary,
    minWidth: 48,
    textAlign: 'right',
    padding: 0,
  },
  unitSuffix: {
    fontSize: 12,
    fontWeight: '600',
    color: ProSettingsTheme.textSecondary,
  },
  computedStrip: {
    flexDirection: 'row',
    backgroundColor: ProSettingsTheme.accentSoft,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: ProSettingsTheme.border,
  },
  computedCell: {
    flex: 1,
    alignItems: 'center',
  },
  computedLabel: {
    fontSize: 11,
    color: ProSettingsTheme.textSecondary,
    fontWeight: '500',
  },
  computedVal: {
    fontSize: 14,
    fontWeight: '800',
    color: ProSettingsTheme.textPrimary,
    marginTop: 2,
  },
  computedDivider: {
    width: 1,
    backgroundColor: ProSettingsTheme.border,
  },
  bloodSection: {
    marginTop: 14,
    gap: 8,
  },
  bloodChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  bloodChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: ProSettingsTheme.accentSoft,
    borderWidth: 1,
    borderColor: ProSettingsTheme.border,
  },
  bloodChipActive: {
    backgroundColor: ProSettingsTheme.accentPrimary,
    borderColor: ProSettingsTheme.accentPrimary,
  },
  bloodChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: ProSettingsTheme.textSecondary,
  },
  bloodChipTextActive: {
    color: '#FFFFFF',
  },
  savePrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: ProSettingsTheme.accentBlue,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 12,
  },
  savePrimaryBtnSaved: {
    backgroundColor: ProSettingsTheme.accentPrimary,
  },
  savePrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  langSegmentRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  langSegmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: ProSettingsTheme.accentSoft,
    borderWidth: 1,
    borderColor: ProSettingsTheme.border,
    alignItems: 'center',
  },
  langSegmentBtnActive: {
    backgroundColor: ProSettingsTheme.accentPrimary,
    borderColor: ProSettingsTheme.accentPrimary,
  },
  langSegmentNative: {
    fontSize: 14,
    fontWeight: '700',
    color: ProSettingsTheme.textPrimary,
  },
  langSegmentSub: {
    fontSize: 10,
    color: ProSettingsTheme.textSecondary,
    marginTop: 1,
  },
  langSegmentTextActive: {
    color: '#FFFFFF',
  },
  langSegmentSubActive: {
    color: '#CBD5E1',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  actionLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: ProSettingsTheme.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 16,
  },
  signOutButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: ProSettingsTheme.danger,
  },
});