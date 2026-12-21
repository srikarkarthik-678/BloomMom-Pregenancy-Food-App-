import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  StatusBar,
} from 'react-native';
import {
  ArrowLeft,
  Baby,
  ShieldCheck,
  Phone,
  KeyRound,
  User,
  MapPin,
  RefreshCw,
} from 'lucide-react-native';
import { supabase } from './supabase';
import { useLanguage, LanguageSelectorBar } from './LanguageContext';

export type UserRole = 'mother' | 'asha_admin';

export interface AuthenticatedUser {
  id: string;
  phone: string;
  role: UserRole;
  fullName: string;
  wardOrWeek: string;
}

interface AuthPortalProps {
  onBack: () => void;
  onAuthSuccess: (user: AuthenticatedUser) => void;
}

// Matching the exact #BE185D color from the active "English" language pill
const RoseTheme = {
  primary: '#BE185D',
  dark: '#9D174D',
  soft: '#FDF2F8',
  softText: '#FCE7F3',
  border: '#FBCFE8',
};

export function AuthPortalScreen({ onBack, onAuthSuccess }: AuthPortalProps) {
  const { t } = useLanguage();

  const [selectedRole, setSelectedRole] = useState<UserRole>('mother');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Phone & OTP States
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  // Username & Profile Metadata States
  const [fullName, setFullName] = useState('');
  const [wardOrWeek, setWardOrWeek] = useState('');
  const [loadingAction, setLoadingAction] = useState<'send_otp' | 'verify_otp' | null>(null);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const formatE164Phone = () => {
    const cleaned = phoneNumber.replace(/\D/g, '');
    const prefix = countryCode.startsWith('+') ? countryCode : `+${countryCode}`;
    return `${prefix}${cleaned}`;
  };

  // STEP 1: DISPATCH SMS OTP VIA SUPABASE (WITH USERNAME INCLUDED)
  const handleSendOtp = async () => {
    if (!fullName.trim()) {
      Alert.alert('Username Required', 'Please enter your name before requesting an OTP.');
      return;
    }

    const cleanedPhone = phoneNumber.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number.');
      return;
    }

    const fullE164Phone = formatE164Phone();
    setLoadingAction('send_otp');

    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: fullE164Phone,
        options: {
          shouldCreateUser: true,
          data: {
            role: selectedRole,
            full_name: fullName.trim(),
            ward_or_week: wardOrWeek.trim() || undefined,
          },
        },
      });

      if (error) throw error;

      setOtpSent(true);
      setResendTimer(60);
      Alert.alert('OTP Sent', `A 6-digit verification code was sent to ${fullE164Phone}.`);
    } catch (err: any) {
      Alert.alert('OTP Dispatch Failed', err?.message || 'Unable to send SMS OTP.');
    } finally {
      setLoadingAction(null);
    }
  };

  // STEP 2: VERIFY OTP & SAVE USERNAME + ROLE IN POSTGRESQL
  const handleVerifyOtp = async () => {
    const cleanToken = otpCode.replace(/\D/g, '');
    if (cleanToken.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter the 6-digit code received via SMS.');
      return;
    }

    const fullE164Phone = formatE164Phone();
    setLoadingAction('verify_otp');

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: fullE164Phone,
        token: cleanToken,
        type: 'sms',
      });

      if (error) throw error;
      if (!data.user) throw new Error('Authentication succeeded, but no user record returned.');

      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (existingProfile && existingProfile.role !== selectedRole) {
        await supabase.auth.signOut();
        setLoadingAction(null);
        const registeredLabel =
          existingProfile.role === 'asha_admin' ? 'ASHA Worker (Admin)' : 'Mother / Parent';
        Alert.alert(
          'Role Mismatch',
          `This mobile number is registered as ${registeredLabel}. Please select the matching role tab to sign in.`
        );
        return;
      }

      const resolvedName =
        fullName.trim() ||
        existingProfile?.full_name ||
        (selectedRole === 'asha_admin' ? 'ASHA Worker' : 'Sophia R');

      const resolvedWardOrWeek =
        wardOrWeek.trim() ||
        existingProfile?.ward_or_week ||
        (selectedRole === 'asha_admin' ? 'Ward 4 • Madhapur' : 'Week 24');

      const { error: upsertError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        phone: fullE164Phone,
        role: existingProfile?.role || selectedRole,
        full_name: resolvedName,
        ward_or_week: resolvedWardOrWeek,
      });

      if (upsertError) throw upsertError;

      setLoadingAction(null);
      onAuthSuccess({
        id: data.user.id,
        phone: fullE164Phone,
        role: (existingProfile?.role as UserRole) || selectedRole,
        fullName: resolvedName,
        wardOrWeek: resolvedWardOrWeek,
      });
    } catch (err: any) {
      setLoadingAction(null);
      Alert.alert('Verification Failed', err?.message || 'Invalid or expired OTP code.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            if (otpSent) {
              setOtpSent(false);
              setOtpCode('');
            } else {
              onBack();
            }
          }}
        >
          <ArrowLeft size={20} color="#0F172A" />
        </TouchableOpacity>
        <LanguageSelectorBar variant="rose" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.title}>
          {authMode === 'signin' ? t.phoneVerification : t.createAccount}
        </Text>
        <Text style={styles.subtitle}>
          {otpSent
            ? `${fullName.trim()} • ${countryCode} ${phoneNumber}`
            : t.selectRoleSubtitle}
        </Text>

        {/* ROLE SELECTOR: MOTHER VS ASHA WORKER ADMIN (#BE185D ACTIVE) */}
        <View style={styles.roleSwitcher}>
          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === 'mother' && styles.roleCardActive,
            ]}
            activeOpacity={0.85}
            disabled={otpSent}
            onPress={() => setSelectedRole('mother')}
          >
            <Baby
              size={22}
              color={selectedRole === 'mother' ? '#FFF' : RoseTheme.primary}
            />
            <Text
              style={[
                styles.roleTitle,
                selectedRole === 'mother' && { color: '#FFF' },
              ]}
            >
              {t.motherRoleTitle}
            </Text>
            <Text
              style={[
                styles.roleDesc,
                selectedRole === 'mother' && { color: RoseTheme.softText },
              ]}
            >
              {t.motherRoleDesc}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.roleCard,
              selectedRole === 'asha_admin' && styles.roleCardActive,
            ]}
            activeOpacity={0.85}
            disabled={otpSent}
            onPress={() => setSelectedRole('asha_admin')}
          >
            <ShieldCheck
              size={22}
              color={selectedRole === 'asha_admin' ? '#FFF' : RoseTheme.primary}
            />
            <Text
              style={[
                styles.roleTitle,
                selectedRole === 'asha_admin' && { color: '#FFF' },
              ]}
            >
              {t.ashaRoleTitle}
            </Text>
            <Text
              style={[
                styles.roleDesc,
                selectedRole === 'asha_admin' && { color: RoseTheme.softText },
              ]}
            >
              {t.ashaRoleDesc}
            </Text>
          </TouchableOpacity>
        </View>

        {/* SIGN IN / SIGN UP MODE TABS */}
        <View style={styles.modeToggleRow}>
          <TouchableOpacity
            style={[
              styles.modeTab,
              authMode === 'signin' && styles.modeTabActive,
            ]}
            onPress={() => {
              setAuthMode('signin');
              setOtpSent(false);
              setOtpCode('');
            }}
          >
            <Text
              style={[
                styles.modeTabText,
                authMode === 'signin' && styles.modeTabTextActive,
              ]}
            >
              {t.signInOtp}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.modeTab,
              authMode === 'signup' && styles.modeTabActive,
            ]}
            onPress={() => {
              setAuthMode('signup');
              setOtpSent(false);
              setOtpCode('');
            }}
          >
            <Text
              style={[
                styles.modeTabText,
                authMode === 'signup' && styles.modeTabTextActive,
              ]}
            >
              {t.signUp}
            </Text>
          </TouchableOpacity>
        </View>

        {/* FORM INPUTS */}
        <View style={styles.formBox}>
          {/* USERNAME FIELD */}
          <View style={styles.inputRow}>
            <User size={18} color="#64748B" />
            <TextInput
              style={styles.input}
              placeholder={
                selectedRole === 'asha_admin'
                  ? 'ASHA Worker Username *'
                  : t.usernamePlaceholder
              }
              placeholderTextColor="#94A3B8"
              value={fullName}
              onChangeText={setFullName}
              editable={!otpSent}
            />
          </View>

          {authMode === 'signup' && !otpSent && (
            <View style={styles.inputRow}>
              <MapPin size={18} color="#64748B" />
              <TextInput
                style={styles.input}
                placeholder={
                  selectedRole === 'asha_admin'
                    ? 'Assigned Ward / Anganwadi Center'
                    : 'Current Pregnancy Week (e.g., Week 24)'
                }
                placeholderTextColor="#94A3B8"
                value={wardOrWeek}
                onChangeText={setWardOrWeek}
              />
            </View>
          )}

          {/* PHONE NUMBER INPUT WITH COUNTRY CODE */}
          <View style={styles.phoneCompositeRow}>
            <TextInput
              style={styles.countryCodeInput}
              value={countryCode}
              onChangeText={setCountryCode}
              keyboardType="phone-pad"
              maxLength={4}
              editable={!otpSent}
            />
            <View style={[styles.inputRow, { flex: 1 }]}>
              <Phone size={18} color="#64748B" />
              <TextInput
                style={styles.input}
                placeholder="10-digit Mobile Number"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                maxLength={10}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                editable={!otpSent}
              />
              {otpSent && (
                <TouchableOpacity
                  onPress={() => {
                    setOtpSent(false);
                    setOtpCode('');
                  }}
                >
                  <Text style={styles.changePhoneText}>Change</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* 6-DIGIT OTP INPUT */}
          {otpSent && (
            <View style={styles.otpSection}>
              <View style={styles.inputRow}>
                <KeyRound size={18} color={RoseTheme.primary} />
                <TextInput
                  style={[styles.input, styles.otpInputText]}
                  placeholder="Enter 6-digit OTP"
                  placeholderTextColor="#94A3B8"
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                  maxLength={6}
                  value={otpCode}
                  onChangeText={(txt) => setOtpCode(txt.replace(/\D/g, '').slice(0, 6))}
                />
              </View>

              <View style={styles.resendRow}>
                <Text style={styles.secureBadgeText}>Encrypted SMS Verification</Text>
                {resendTimer > 0 ? (
                  <Text style={styles.timerText}>Resend in {resendTimer}s</Text>
                ) : (
                  <TouchableOpacity
                    style={styles.resendBtn}
                    onPress={handleSendOtp}
                    disabled={loadingAction !== null}
                  >
                    <RefreshCw size={13} color={RoseTheme.dark} />
                    <Text style={styles.resendBtnText}>Resend OTP</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* PRIMARY ACTION BUTTON (#BE185D) */}
          {!otpSent ? (
            <TouchableOpacity
              style={styles.primaryBtn}
              activeOpacity={0.85}
              onPress={handleSendOtp}
              disabled={loadingAction !== null}
            >
              {loadingAction === 'send_otp' ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.primaryBtnText}>{t.sendOtpBtn}</Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.primaryBtn}
              activeOpacity={0.85}
              onPress={handleVerifyOtp}
              disabled={loadingAction !== null}
            >
              {loadingAction === 'verify_otp' ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.primaryBtnText}>
                  {selectedRole === 'asha_admin' ? t.verifyAshaBtn : t.verifyOtpBtn}
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 28) + 8 : 0,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 20,
  },
  roleSwitcher: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  roleCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  roleCardActive: {
    backgroundColor: RoseTheme.primary,
    borderColor: RoseTheme.primary,
  },
  roleTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 4,
  },
  roleDesc: {
    fontSize: 11,
    color: '#64748B',
  },
  modeToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  modeTabTextActive: {
    color: RoseTheme.primary,
  },
  formBox: {
    gap: 12,
  },
  phoneCompositeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countryCodeInput: {
    width: 64,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
  },
  changePhoneText: {
    fontSize: 12,
    fontWeight: '700',
    color: RoseTheme.primary,
  },
  otpSection: {
    gap: 8,
  },
  otpInputText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 4,
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  secureBadgeText: {
    fontSize: 11,
    color: '#94A3B8',
    fontWeight: '600',
  },
  timerText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  resendBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: RoseTheme.dark,
  },
  primaryBtn: {
    backgroundColor: RoseTheme.primary,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
    shadowColor: RoseTheme.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
  },
});