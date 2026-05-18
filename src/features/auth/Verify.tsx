import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {useSelector} from 'react-redux';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import {useAppDispatch, RootState} from '../../app/store';
import {userVerify} from './userSlice';

type VerifyFormValues = {
  code: string;
};

type AccountType = 'patient' | 'wholesaler' | 'retailer' | 'dialysis' | 'insurance';

const PASSWORD_RESET_ROUTE_NAME = 'PasswordReset';

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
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

const VerifyScreen = ({route, navigation}: any) => {
  const dispatch = useAppDispatch();

  const {user, loading, message} = useSelector(
    (state: RootState) => state.user,
  );

  const routeParams = route?.params || {};

  const nextPage = routeParams?.nextPage || '';
  const phone = routeParams?.phone || user?.phone || '';
  const account = (routeParams?.account || 'patient') as AccountType;

  /**
   * For forgot-password flow, ForgotPassword.tsx sends otp here.
   */
  const expectedOtp = String(
    routeParams?.otp || routeParams?.code || routeParams?.verificationCode || '',
  ).trim();

  const isPasswordResetFlow = nextPage === PASSWORD_RESET_ROUTE_NAME;

  const [screenMessage, setScreenMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');
  const [verifyingLocalOtp, setVerifyingLocalOtp] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm<VerifyFormValues>({
    defaultValues: {
      code: '',
    },
  });

  useEffect(() => {
    if (message) {
      setScreenMessage(message);
      setMessageType('error');
    }
  }, [message]);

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

  const showMessage = useCallback(
    (text: string, type: 'error' | 'success' = 'error') => {
      setScreenMessage(text);
      setMessageType(type);
    },
    [],
  );

  const handleCodeChange = useCallback(
    (text: string, onChange: (value: string) => void) => {
      const digitsOnly = String(text || '').replace(/\D/g, '').slice(0, 6);

      onChange(digitsOnly);
      setValue('code', digitsOnly, {shouldValidate: true});

      if (screenMessage) {
        setScreenMessage('');
      }
    },
    [screenMessage, setValue],
  );

  const verifyPasswordResetOtp = useCallback(
    async (code: string) => {
      if (!phone) {
        showMessage('Phone number is missing. Please start again.');
        return;
      }

      if (!account) {
        showMessage('Account type is missing. Please start again.');
        return;
      }

      if (!expectedOtp) {
        showMessage(
          'Verification code was not found. Please request a new password reset code.',
        );
        return;
      }

      setVerifyingLocalOtp(true);

      try {
        const enteredCode = String(code || '').trim();
        const validCode = String(expectedOtp || '').trim();

        if (enteredCode !== validCode) {
          showMessage('Incorrect verification code. Please check and try again.');
          return;
        }

        showMessage('Verification successful.', 'success');

        navigation.navigate(PASSWORD_RESET_ROUTE_NAME, {
          phone,
          account,
          verificationCode: enteredCode,
          otp: enteredCode,
        });
      } finally {
        setVerifyingLocalOtp(false);
      }
    },
    [account, expectedOtp, navigation, phone, showMessage],
  );

  const verifyFirstTimeUser = useCallback(
    async (code: string) => {
      if (!user?.id) {
        showMessage('User not found. Please register or login again.');
        return;
      }

      try {
        await dispatch(
          userVerify({
            user_id: user.id,
            code,
          }),
        ).unwrap();

        showMessage('Phone verified successfully.', 'success');
      } catch (error: unknown) {
        if (typeof error === 'string') {
          showMessage(error);
        } else if (error instanceof Error) {
          showMessage(error.message);
        } else {
          showMessage('Verification failed. Please try again.');
        }
      }
    },
    [dispatch, showMessage, user?.id],
  );

  const onSubmit = useCallback(
    async (data: VerifyFormValues) => {
      const code = String(data.code || '').trim();

      if (!code) {
        showMessage('Verification code is required.');
        return;
      }

      if (code.length < 6) {
        showMessage('Please enter the 6-digit verification code.');
        return;
      }

      if (isPasswordResetFlow) {
        await verifyPasswordResetOtp(code);
        return;
      }

      await verifyFirstTimeUser(code);
    },
    [
      isPasswordResetFlow,
      showMessage,
      verifyFirstTimeUser,
      verifyPasswordResetOtp,
    ],
  );

  const isBusy = loading || verifyingLocalOtp;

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
                <Icon name="shield" color={palette.white} size={26} />
              </View>

              <Text style={styles.heroEyebrow}>
                {isPasswordResetFlow ? 'Secure OTP Verification' : 'Phone Verification'}
              </Text>

              <Text style={styles.heroTitle}>Verify Code</Text>

              <Text style={styles.heroSubtitle}>
                {isPasswordResetFlow
                  ? `Enter the code sent to ${maskedPhone} for your ${accountLabel} account.`
                  : 'Enter the verification code sent to your phone number.'}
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

              <View style={styles.infoCard}>
                <View style={styles.infoIconCircle}>
                  <Icon
                    name={isPasswordResetFlow ? 'lock' : 'smartphone'}
                    color={palette.primaryBlue}
                    size={18}
                  />
                </View>

                <View style={styles.infoTextWrap}>
                  <Text style={styles.infoTitle}>
                    {isPasswordResetFlow
                      ? `${accountLabel} password reset`
                      : 'Phone number verification'}
                  </Text>

                  <Text style={styles.infoSubtitle}>
                    {isPasswordResetFlow
                      ? 'This code protects your account from unauthorized password resets.'
                      : 'Complete verification to activate your account.'}
                  </Text>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Verification Code</Text>

                <Text style={styles.helperText}>
                  Enter the 6-digit code you received by SMS.
                </Text>

                <Controller
                  control={control}
                  name="code"
                  rules={{
                    required: true,
                    minLength: 6,
                    maxLength: 6,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <View
                      style={[
                        styles.codeInputWrapper,
                        errors.code && styles.inputErrorBorder,
                      ]}>
                      <Icon name="key" color={palette.textMuted} size={18} />

                      <TextInput
                        value={value}
                        onBlur={onBlur}
                        editable={!isBusy}
                        onChangeText={text => handleCodeChange(text, onChange)}
                        placeholder="Enter code"
                        placeholderTextColor="#94A3B8"
                        keyboardType="number-pad"
                        maxLength={6}
                        style={styles.codeInput}
                      />
                    </View>
                  )}
                />

                {errors.code ? (
                  <Text style={styles.errorText}>
                    Please enter the 6-digit verification code.
                  </Text>
                ) : null}
              </View>

              <TouchableOpacity
                activeOpacity={0.88}
                disabled={isBusy}
                onPress={handleSubmit(onSubmit)}
                style={[styles.actionButton, isBusy && styles.actionButtonDisabled]}>
                {isBusy ? (
                  <ActivityIndicator color={palette.white} />
                ) : (
                  <>
                    <Text style={styles.actionButtonText}>Verify Code</Text>

                    <Icon
                      name="arrow-right"
                      color={palette.white}
                      size={18}
                      style={styles.actionButtonIcon}
                    />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                disabled={isBusy}
                onPress={() => {
                  if (isPasswordResetFlow) {
                    Alert.alert(
                      'Request New Code',
                      'Go back to Forgot Password and request a new verification code.',
                      [
                        {
                          text: 'Cancel',
                          style: 'cancel',
                        },
                        {
                          text: 'Go Back',
                          onPress: () => navigation.goBack(),
                        },
                      ],
                    );
                    return;
                  }

                  navigation.navigate('Login');
                }}
                style={styles.bottomLink}
                activeOpacity={0.75}>
                <Text style={styles.bottomLinkText}>
                  {isPasswordResetFlow
                    ? 'Did not receive the code? '
                    : 'Already have an account? '}

                  <Text style={styles.bottomLinkAccent}>
                    {isPasswordResetFlow ? 'Request again' : 'Login'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default VerifyScreen;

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
    borderRadius: 28,
    paddingVertical: 30,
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
    width: 62,
    height: 62,
    borderRadius: 31,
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
    fontSize: 29,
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
    borderRadius: 26,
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
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: palette.softBlue,
    borderWidth: 1,
    borderColor: '#DCEBFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 18,
  },
  infoIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoTitle: {
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '900',
  },
  infoSubtitle: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  fieldGroup: {
    marginBottom: 20,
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
    lineHeight: 18,
    color: palette.textMuted,
  },
  codeInputWrapper: {
    minHeight: 62,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    backgroundColor: palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  inputErrorBorder: {
    borderColor: palette.errorText,
  },
  codeInput: {
    flex: 1,
    color: palette.textDark,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 4,
    paddingHorizontal: 12,
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    color: palette.errorText,
    fontWeight: '700',
  },
  actionButton: {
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