import React, {useCallback, useState} from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  ToastAndroid,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import {API_URL} from '../../utils/config';
import {sendOTP} from '../services/otpService';

type AccountType = 'patient' | 'wholesaler' | 'retailer' | 'dialysis' | 'insurance';

type AccountOption = {
  label: string;
  value: AccountType;
  description: string;
  icon: string;
};

const ACCOUNT_OPTIONS: AccountOption[] = [
  {
    label: 'Patient',
    value: 'patient',
    description: 'Personal patient account',
    icon: 'user',
  },
  {
    label: 'Wholesaler',
    value: 'wholesaler',
    description: 'Wholesale medicine account',
    icon: 'package',
  },
  {
    label: 'Retailer',
    value: 'retailer',
    description: 'Retail pharmacy account',
    icon: 'shopping-bag',
  },
  {
    label: 'Dialysis',
    value: 'dialysis',
    description: 'Dialysis service account',
    icon: 'activity',
  },
  {
    label: 'Insurance',
    value: 'insurance',
    description: 'Insurance account',
    icon: 'shield',
  },
];

const VERIFY_ROUTE_NAME = 'Verify';
const PASSWORD_RESET_ROUTE_NAME = 'PasswordReset';

const palette = {
  primaryBlue: '#1D4ED8',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  errorBg: '#FFF1F2',
  errorText: '#DC2626',
  successBg: '#F0FDF4',
  successText: '#16A34A',
};

const ForgotPasswordScreen = ({navigation}: any) => {
  const [phone, setPhone] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<AccountType>('patient');
  const [loading, setLoading] = useState(false);
  const [localMessage, setLocalMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');

  const selectedAccountOption =
    ACCOUNT_OPTIONS.find(item => item.value === selectedAccount) ||
    ACCOUNT_OPTIONS[0];

  const showToast = useCallback((message: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
      return;
    }

    Alert.alert('', message);
  }, []);

  const showMessage = useCallback(
    (message: string, type: 'error' | 'success' = 'error') => {
      setLocalMessage(message);
      setMessageType(type);
    },
    [],
  );

  const normalizePhoneForDb = useCallback((raw: string) => {
    let cleaned = String(raw || '').replace(/[^\d]/g, '');

    if (!cleaned) {
      return '';
    }

    if (cleaned.startsWith('2550')) {
      cleaned = '255' + cleaned.substring(4);
    }

    if (cleaned.startsWith('255')) {
      return cleaned;
    }

    if (cleaned.startsWith('0')) {
      return '255' + cleaned.substring(1);
    }

    return '255' + cleaned;
  }, []);

  const formatPhoneForSms = useCallback((phoneForDb: string) => {
    return `+${phoneForDb}`;
  }, []);

  const isValidTanzaniaPhone = useCallback((value: string) => {
    return /^255\d{9}$/.test(value);
  }, []);

  const formatAccountLabel = useCallback((account: string) => {
    const option = ACCOUNT_OPTIONS.find(item => item.value === account);
    return option?.label || account;
  }, []);

  const handlePhoneChange = useCallback((text: string) => {
    const digitsOnly = String(text || '').replace(/\D/g, '');

    if (digitsOnly.startsWith('255')) {
      setPhone(digitsOnly.substring(3, 12));
      return;
    }

    if (digitsOnly.startsWith('0')) {
      setPhone(digitsOnly.substring(1, 10));
      return;
    }

    setPhone(digitsOnly.slice(0, 9));
  }, []);

  const handleSelectAccount = useCallback((account: AccountType) => {
    setSelectedAccount(account);
    setLocalMessage('');
  }, []);

  const getErrorMessage = useCallback((error: any) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.response?.data?.errors?.phone?.[0] ||
      error?.response?.data?.errors?.account?.[0] ||
      error?.message ||
      'Unable to process your request right now. Please try again.'
    );
  }, []);

  const getOtpFailureMessage = useCallback((otpResponse: any) => {
    const rawMessage =
      otpResponse?.message ||
      otpResponse?.error?.message ||
      otpResponse?.error ||
      otpResponse?.data?.message ||
      otpResponse?.data?.error ||
      'We could not send the verification code right now. Please try again.';

    if (Array.isArray(rawMessage)) {
      const firstError = rawMessage[0];

      return String(
        firstError?.message ||
          firstError?.status ||
          firstError?.statusCode ||
          'We could not send the verification code right now. Please try again.',
      );
    }

    if (typeof rawMessage === 'object') {
      return String(
        rawMessage?.message ||
          rawMessage?.error ||
          rawMessage?.SMSMessageData?.Message ||
          'We could not send the verification code right now. Please try again.',
      );
    }

    return String(rawMessage);
  }, []);

  const navigateToVerify = useCallback(
    (params: {
      phone: string;
      otp: string;
      account: AccountType;
      nextPage: string;
    }) => {
      console.log('FORGOT PASSWORD NAVIGATING TO VERIFY:', {
        routeName: VERIFY_ROUTE_NAME,
        phone: params.phone,
        account: params.account,
        nextPage: params.nextPage,
      });

      navigation.navigate(VERIFY_ROUTE_NAME, params);
    },
    [navigation],
  );

  const handleForgotPassword = useCallback(async () => {
    if (loading) {
      return;
    }

    const phoneForDb = normalizePhoneForDb(phone);
    const accountForReset = selectedAccount;

    if (!accountForReset) {
      showToast('Please select account type.');
      showMessage('Please select the account type you want to reset.');
      return;
    }

    if (!phoneForDb) {
      showToast('Phone number is required.');
      showMessage(
        `Please enter the phone number linked to your ${formatAccountLabel(
          accountForReset,
        )} account.`,
      );
      return;
    }

    if (!isValidTanzaniaPhone(phoneForDb)) {
      showToast('Please enter a valid Tanzania phone number.');
      showMessage('Please enter a valid Tanzania mobile number.');
      return;
    }

    try {
      setLoading(true);
      setLocalMessage('');

      console.log('FORGOT PASSWORD CHECK REQUEST:', {
        phone: phoneForDb,
        account: accountForReset,
      });

      const checkRes = await axios.post(
        `${API_URL}/auth/check-phone-account-password-reset`,
        {
          phone: phoneForDb,
          account: accountForReset,
        },
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        },
      );

      console.log('FORGOT PASSWORD CHECK RESPONSE:', checkRes.data);

      if (!checkRes?.data?.exists) {
        const message =
          checkRes?.data?.message ||
          `This phone number is not registered as a ${formatAccountLabel(
            accountForReset,
          )} account.`;

        showMessage(message);
        Alert.alert('Account Not Found', message);
        return;
      }

      const responseAccount = String(
        checkRes?.data?.account ||
          checkRes?.data?.user?.account ||
          accountForReset,
      ).toLowerCase();

      if (responseAccount !== accountForReset) {
        const message = `This phone number does not belong to the selected ${formatAccountLabel(
          accountForReset,
        )} account. Please select the correct account type.`;

        showMessage(message);
        Alert.alert('Account Type Mismatch', message);
        return;
      }

      const verifiedPhoneForDb = normalizePhoneForDb(
        checkRes?.data?.phone || phoneForDb,
      );

      if (!isValidTanzaniaPhone(verifiedPhoneForDb)) {
        const message =
          'The verified phone number returned by the server is invalid. Please contact support.';

        showMessage(message);
        Alert.alert('Invalid Phone', message);
        return;
      }

      const verifiedPhoneForSms = formatPhoneForSms(verifiedPhoneForDb);

      const otpResponse = await sendOTP(verifiedPhoneForSms);

      console.log('FORGOT PASSWORD OTP RESPONSE:', otpResponse);

      if (!otpResponse.success) {
        const message = getOtpFailureMessage(otpResponse);

        showMessage(message);
        Alert.alert('Verification Failed', message);
        return;
      }

      const receivedOtp = otpResponse.otp;

      if (!receivedOtp) {
        const message =
          'Verification code was sent, but OTP was not returned for local verification. Please check otpService response.';

        showMessage(message);
        Alert.alert('OTP Missing', message);
        return;
      }

      showMessage('Verification code sent successfully.', 'success');

      navigateToVerify({
        phone: verifiedPhoneForDb,
        otp: String(receivedOtp),
        account: accountForReset,
        nextPage: PASSWORD_RESET_ROUTE_NAME,
      });
    } catch (error: any) {
      console.log('FORGOT PASSWORD ERROR:', {
        message: error?.message,
        status: error?.response?.status,
        data: error?.response?.data,
      });

      const message = getErrorMessage(error);

      showMessage(message);
      Alert.alert('Request Failed', message);
    } finally {
      setLoading(false);
    }
  }, [
    phone,
    selectedAccount,
    loading,
    normalizePhoneForDb,
    formatPhoneForSms,
    isValidTanzaniaPhone,
    formatAccountLabel,
    getErrorMessage,
    getOtpFailureMessage,
    navigateToVerify,
    showMessage,
    showToast,
  ]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.page}>
            <View style={styles.heroCard}>
              <View style={styles.heroIconWrap}>
                <Icon name="lock" color={palette.white} size={24} />
              </View>

              <Text style={styles.heroEyebrow}>Secure Account Recovery</Text>

              <Text style={styles.heroTitle}>Forgot Password</Text>

              <Text style={styles.heroSubtitle}>
                Select your account type and enter the registered phone number.
                We will verify both before sending a reset code.
              </Text>
            </View>

            <View style={styles.formCard}>
              {!!localMessage ? (
                <View
                  style={[
                    styles.statusCard,
                    messageType === 'success' && styles.successCard,
                  ]}>
                  <Text
                    style={[
                      styles.statusText,
                      messageType === 'success' && styles.successText,
                    ]}>
                    {localMessage}
                  </Text>
                </View>
              ) : null}

              <Text style={styles.label}>Account Type</Text>

              <Text style={styles.helperText}>
                Choose the exact account you want to reset.
              </Text>

              <View style={styles.accountGrid}>
                {ACCOUNT_OPTIONS.map(item => {
                  const active = selectedAccount === item.value;

                  return (
                    <TouchableOpacity
                      key={item.value}
                      activeOpacity={0.84}
                      disabled={loading}
                      onPress={() => handleSelectAccount(item.value)}
                      style={[
                        styles.accountChip,
                        active && styles.accountChipActive,
                      ]}>
                      <Icon
                        name={item.icon as any}
                        color={active ? palette.white : palette.primaryBlue}
                        size={16}
                      />

                      <Text
                        style={[
                          styles.accountChipText,
                          active && styles.accountChipTextActive,
                        ]}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.selectedAccountInfo}>
                <View style={styles.selectedAccountIcon}>
                  <Icon
                    name={selectedAccountOption.icon as any}
                    color={palette.primaryBlue}
                    size={18}
                  />
                </View>

                <View style={styles.selectedAccountTextWrap}>
                  <Text style={styles.selectedAccountTitle}>
                    {selectedAccountOption.label}
                  </Text>

                  <Text style={styles.selectedAccountDescription}>
                    {selectedAccountOption.description}
                  </Text>
                </View>
              </View>

              <Text style={styles.label}>
                {selectedAccountOption.label} Phone Number
              </Text>

              <Text style={styles.helperText}>
                Use the phone number linked to your{' '}
                {selectedAccountOption.label.toLowerCase()} account.
              </Text>

              <View style={styles.phoneInputWrapper}>
                <View style={styles.countryCodeBox}>
                  <Text style={styles.countryCodeText}>+255</Text>
                </View>

                <TextInput
                  value={phone}
                  editable={!loading}
                  onChangeText={handlePhoneChange}
                  placeholder="712 345 678"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  maxLength={9}
                  style={styles.phoneInputField}
                />
              </View>

              <View style={styles.securityNote}>
                <Icon name="shield" color={palette.primaryBlue} size={16} />

                <Text style={styles.securityNoteText}>
                  For security, password reset is allowed only when the phone
                  number and selected account type both match.
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.actionButton, loading && styles.actionButtonDisabled]}
                onPress={handleForgotPassword}
                disabled={loading}
                activeOpacity={0.9}>
                {loading ? (
                  <ActivityIndicator color={palette.white} />
                ) : (
                  <>
                    <Text style={styles.actionButtonText}>
                      Request Password Reset
                    </Text>

                    <Icon
                      name="arrow-right"
                      size={18}
                      color={palette.white}
                      style={styles.actionButtonIcon}
                    />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                disabled={loading}
                onPress={() => navigation.navigate('Login')}
                style={styles.bottomLink}
                activeOpacity={0.75}>
                <Text style={styles.bottomLinkText}>
                  Already have an account?{' '}
                  <Text style={styles.bottomLinkAccent}>Login</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: palette.background,
    paddingBottom: 32,
  },
  page: {
    flexGrow: 1,
    paddingHorizontal: 18,
  },
  heroCard: {
    marginTop: 18,
    backgroundColor: palette.primaryBlue,
    borderRadius: 26,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 6,
    },
    elevation: 5,
  },
  heroIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  heroEyebrow: {
    fontSize: 13,
    color: '#DCE8FF',
    marginBottom: 6,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 28,
    color: palette.white,
    fontWeight: '900',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: '#DCE8FF',
    textAlign: 'center',
  },
  formCard: {
    marginTop: 22,
    backgroundColor: palette.white,
    borderRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },
  statusCard: {
    backgroundColor: palette.errorBg,
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  successCard: {
    backgroundColor: palette.successBg,
    borderColor: '#BBF7D0',
  },
  statusText: {
    fontSize: 13,
    color: palette.errorText,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 18,
  },
  successText: {
    color: palette.successText,
  },
  label: {
    marginTop: 4,
    fontSize: 14,
    color: palette.textDark,
    fontWeight: '800',
  },
  helperText: {
    marginTop: 5,
    marginBottom: 12,
    fontSize: 12,
    lineHeight: 18,
    color: palette.textMuted,
  },
  accountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 14,
  },
  accountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.softBlue,
    borderWidth: 1,
    borderColor: '#DCEBFF',
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  accountChipActive: {
    backgroundColor: palette.primaryBlue,
    borderColor: palette.primaryBlue,
  },
  accountChipText: {
    marginLeft: 7,
    color: palette.primaryBlue,
    fontSize: 12,
    fontWeight: '900',
  },
  accountChipTextActive: {
    color: palette.white,
  },
  selectedAccountInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 18,
    padding: 14,
    marginBottom: 18,
  },
  selectedAccountIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedAccountTextWrap: {
    flex: 1,
  },
  selectedAccountTitle: {
    color: palette.textDark,
    fontSize: 15,
    fontWeight: '900',
  },
  selectedAccountDescription: {
    marginTop: 3,
    color: palette.textMuted,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  phoneInputWrapper: {
    width: '100%',
    height: 62,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.white,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    overflow: 'hidden',
  },
  countryCodeBox: {
    height: '100%',
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.softBlue,
    borderRightWidth: 1,
    borderRightColor: '#D9E5F4',
  },
  countryCodeText: {
    color: palette.textDark,
    fontSize: 15,
    fontWeight: '900',
  },
  phoneInputField: {
    flex: 1,
    height: 60,
    color: palette.textDark,
    fontSize: 16,
    fontWeight: '700',
    paddingHorizontal: 16,
  },
  securityNote: {
    marginTop: 14,
    backgroundColor: palette.softBlue,
    borderWidth: 1,
    borderColor: '#DCEBFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  securityNoteText: {
    flex: 1,
    marginLeft: 9,
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  actionButton: {
    marginTop: 22,
    height: 56,
    borderRadius: 18,
    backgroundColor: palette.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: palette.primaryBlue,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 3,
  },
  actionButtonDisabled: {
    opacity: 0.75,
  },
  actionButtonText: {
    color: palette.white,
    fontSize: 16,
    fontWeight: '900',
  },
  actionButtonIcon: {
    marginLeft: 8,
  },
  bottomLink: {
    marginTop: 22,
    alignItems: 'center',
  },
  bottomLinkText: {
    fontSize: 14,
    color: palette.primaryBlue,
    textAlign: 'center',
  },
  bottomLinkAccent: {
    color: palette.primaryOrange,
    fontWeight: '900',
  },
});