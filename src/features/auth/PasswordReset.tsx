import React, {useCallback, useMemo, useState} from 'react';
import {
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ToastAndroid,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {useForm, Controller} from 'react-hook-form';

import {API_URL} from '../../utils/config';

type AccountType = 'patient' | 'wholesaler' | 'retailer' | 'dialysis' | 'insurance';

type FormData = {
  password: string;
  confirmPassword: string;
};

const RESET_PASSWORD_ENDPOINT = `${API_URL}/auth/reset-password-by-phone-account`;

const palette = {
  primaryBlue: '#1D4ED8',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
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

const PasswordResetScreen = ({route, navigation}: any) => {
  const params = route?.params || {};

  const phone = String(params?.phone || '');
  const account = String(params?.account || 'patient') as AccountType;

  const verificationCode = String(
    params?.verificationCode || params?.otp || params?.code || '',
  );

  const [loading, setLoading] = useState(false);
  const [screenMessage, setScreenMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');

  const [passwordHidden, setPasswordHidden] = useState(true);
  const [confirmPasswordHidden, setConfirmPasswordHidden] = useState(true);

  const {
    control,
    handleSubmit,
    watch,
    formState: {errors},
  } = useForm<FormData>({
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const passwordValue = watch('password');

  const accountLabel = useMemo(() => {
    return String(account || 'patient')
      .replace(/_/g, ' ')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  }, [account]);

  const maskedPhone = useMemo(() => {
    const clean = String(phone || '').replace(/\D/g, '');

    if (clean.length < 6) {
      return phone || 'your phone number';
    }

    return `+${clean.slice(0, 3)} *** *** ${clean.slice(-3)}`;
  }, [phone]);

  const showToast = useCallback((message: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(message, ToastAndroid.SHORT);
      return;
    }

    Alert.alert('', message);
  }, []);

  const showMessage = useCallback(
    (message: string, type: 'error' | 'success' = 'error') => {
      setScreenMessage(message);
      setMessageType(type);
    },
    [],
  );

  const getErrorMessage = useCallback((error: any) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.response?.data?.errors?.password?.[0] ||
      error?.response?.data?.errors?.password_confirmation?.[0] ||
      error?.response?.data?.errors?.phone?.[0] ||
      error?.response?.data?.errors?.account?.[0] ||
      error?.message ||
      'Password reset failed. Please try again.'
    );
  }, []);

  const onSubmit = useCallback(
    async (data: FormData) => {
      if (loading) {
        return;
      }

      if (!phone) {
        const message =
          'Phone number is missing. Please restart password reset.';
        showMessage(message);
        showToast(message);
        return;
      }

      if (!account) {
        const message =
          'Account type is missing. Please restart password reset.';
        showMessage(message);
        showToast(message);
        return;
      }

      if (!verificationCode) {
        const message = 'Verification code is missing. Please verify OTP again.';
        showMessage(message);
        showToast(message);
        return;
      }

      if (!data.password || data.password.length < 8) {
        showMessage('Password must be at least 8 characters.');
        return;
      }

      if (!data.confirmPassword) {
        showMessage('Please confirm your new password.');
        return;
      }

      if (data.password !== data.confirmPassword) {
        showMessage('New password and confirm password do not match.');
        return;
      }

      try {
        setLoading(true);
        setScreenMessage('');

        const payload = {
          phone,
          account,
          code: verificationCode,
          otp: verificationCode,
          password: data.password,
          password_confirmation: data.confirmPassword,
        };

        console.log('PASSWORD RESET REQUEST:', {
          endpoint: RESET_PASSWORD_ENDPOINT,
          phone,
          account,
          hasCode: Boolean(verificationCode),
          passwordLength: data.password.length,
        });

        const response = await axios.post(RESET_PASSWORD_ENDPOINT, payload, {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        });

        console.log('PASSWORD RESET RESPONSE:', response.data);

        if (
          response?.data?.status === false ||
          response?.data?.success === false
        ) {
          const message =
            response?.data?.message ||
            response?.data?.error ||
            'Password reset failed. Please try again.';

          showMessage(message);
          Alert.alert('Reset Failed', message);
          return;
        }

        const successMessage =
          response?.data?.message || 'Password reset successfully.';

        showMessage(successMessage, 'success');
        showToast(successMessage);

        navigation.reset({
          index: 0,
          routes: [{name: 'Login'}],
        });
      } catch (error: any) {
        console.log('PASSWORD RESET ERROR:', {
          message: error?.message,
          status: error?.response?.status,
          data: error?.response?.data,
        });

        const message = getErrorMessage(error);

        showMessage(message);
        Alert.alert('Reset Failed', message);
      } finally {
        setLoading(false);
      }
    },
    [
      account,
      getErrorMessage,
      loading,
      navigation,
      phone,
      showMessage,
      showToast,
      verificationCode,
    ],
  );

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

              <Text style={styles.heroEyebrow}>Almost done</Text>

              <Text style={styles.heroTitle}>Reset Password</Text>

              <Text style={styles.heroSubtitle}>
                Create and confirm a new secure password for your {accountLabel}{' '}
                account.
              </Text>
            </View>

            <View style={styles.formCard}>
              {!!screenMessage ? (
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
                    {screenMessage}
                  </Text>
                </View>
              ) : null}

              <View style={styles.accountInfoCard}>
                <View style={styles.accountInfoIcon}>
                  <Icon name="shield" color={palette.primaryBlue} size={18} />
                </View>

                <View style={styles.accountInfoTextWrap}>
                  <Text style={styles.accountInfoTitle}>
                    {accountLabel} Account
                  </Text>

                  <Text style={styles.accountInfoSubtitle}>
                    Resetting password for {maskedPhone}
                  </Text>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>New Password</Text>

                <Text style={styles.helperText}>
                  Enter a new password with at least 8 characters.
                </Text>

                <View
                  style={[
                    styles.passwordInputContainer,
                    errors.password && styles.inputErrorBorder,
                  ]}>
                  <Controller
                    control={control}
                    name="password"
                    rules={{
                      required: true,
                      minLength: 8,
                    }}
                    render={({field: {onChange, onBlur, value}}) => (
                      <TextInput
                        style={styles.passwordInputField}
                        secureTextEntry={passwordHidden}
                        placeholder="Enter new password"
                        placeholderTextColor="#94A3B8"
                        onBlur={onBlur}
                        onChangeText={text => {
                          onChange(text);

                          if (screenMessage) {
                            setScreenMessage('');
                          }
                        }}
                        value={value}
                        editable={!loading}
                        autoCapitalize="none"
                        autoCorrect={false}
                        textContentType="newPassword"
                      />
                    )}
                  />

                  <TouchableOpacity
                    onPress={() => setPasswordHidden(prev => !prev)}
                    style={styles.eyeButton}
                    disabled={loading}
                    activeOpacity={0.75}>
                    <Icon
                      name={passwordHidden ? 'eye' : 'eye-off'}
                      size={20}
                      color={palette.primaryBlue}
                    />
                  </TouchableOpacity>
                </View>

                {errors.password ? (
                  <Text style={styles.errorText}>
                    Password must be at least 8 characters.
                  </Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Confirm Password</Text>

                <Text style={styles.helperText}>
                  Re-enter the new password exactly as above.
                </Text>

                <View
                  style={[
                    styles.passwordInputContainer,
                    errors.confirmPassword && styles.inputErrorBorder,
                  ]}>
                  <Controller
                    control={control}
                    name="confirmPassword"
                    rules={{
                      required: true,
                      validate: value =>
                        value === passwordValue ||
                        'New password and confirm password do not match.',
                    }}
                    render={({field: {onChange, onBlur, value}}) => (
                      <TextInput
                        style={styles.passwordInputField}
                        secureTextEntry={confirmPasswordHidden}
                        placeholder="Confirm new password"
                        placeholderTextColor="#94A3B8"
                        onBlur={onBlur}
                        onChangeText={text => {
                          onChange(text);

                          if (screenMessage) {
                            setScreenMessage('');
                          }
                        }}
                        value={value}
                        editable={!loading}
                        autoCapitalize="none"
                        autoCorrect={false}
                        textContentType="newPassword"
                      />
                    )}
                  />

                  <TouchableOpacity
                    onPress={() => setConfirmPasswordHidden(prev => !prev)}
                    style={styles.eyeButton}
                    disabled={loading}
                    activeOpacity={0.75}>
                    <Icon
                      name={confirmPasswordHidden ? 'eye' : 'eye-off'}
                      size={20}
                      color={palette.primaryBlue}
                    />
                  </TouchableOpacity>
                </View>

                {errors.confirmPassword ? (
                  <Text style={styles.errorText}>
                    {typeof errors.confirmPassword.message === 'string'
                      ? errors.confirmPassword.message
                      : 'Please confirm your new password.'}
                  </Text>
                ) : null}
              </View>

              <View style={styles.securityNote}>
                <Icon name="info" color={palette.primaryBlue} size={16} />

                <Text style={styles.securityNoteText}>
                  This password reset will only update the account matching this
                  phone number and account type.
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  loading && styles.actionButtonDisabled,
                ]}
                onPress={handleSubmit(onSubmit)}
                disabled={loading}
                activeOpacity={0.9}>
                {loading ? (
                  <ActivityIndicator color={palette.white} />
                ) : (
                  <>
                    <Text style={styles.actionButtonText}>Reset Password</Text>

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

export default PasswordResetScreen;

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
  accountInfoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 18,
    padding: 14,
    marginBottom: 18,
  },
  accountInfoIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  accountInfoTextWrap: {
    flex: 1,
  },
  accountInfoTitle: {
    color: palette.textDark,
    fontSize: 15,
    fontWeight: '900',
  },
  accountInfoSubtitle: {
    marginTop: 3,
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    color: palette.textDark,
    fontWeight: '900',
  },
  helperText: {
    marginTop: 5,
    marginBottom: 12,
    fontSize: 12,
    color: palette.textMuted,
    lineHeight: 18,
  },
  passwordInputContainer: {
    minHeight: 62,
    borderRadius: 18,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 10,
  },
  inputErrorBorder: {
    borderColor: palette.errorText,
  },
  passwordInputField: {
    flex: 1,
    color: palette.textDark,
    fontSize: 16,
    paddingVertical: 14,
  },
  eyeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    color: palette.errorText,
    fontWeight: '700',
  },
  securityNote: {
    marginTop: 2,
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