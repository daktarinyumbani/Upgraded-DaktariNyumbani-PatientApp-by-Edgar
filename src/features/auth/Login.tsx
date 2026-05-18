import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ToastAndroid,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {useForm, Controller} from 'react-hook-form';
import {useIsFocused} from '@react-navigation/native';
import PhoneInput from 'react-native-phone-number-input';

import {userLogin} from './userSlice';
import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import {Container} from '../../components/Container';
import {useAppDispatch, useAppSelector} from '../../app/store';

interface LoginFormValues {
  phone: string;
  password: string;
}

const palette = {
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  deepOrange: '#EA580C',
  lightOrange: '#FFF1E8',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  errorBg: '#FFF1F2',
  errorText: '#DC2626',
  overlay: 'rgba(15, 23, 42, 0.28)',
};

const LoginScreen = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const {loading, message, token} = useAppSelector(state => state.user);

  const isFocused = useIsFocused();
  const phoneInput = useRef<PhoneInput>(null);

  const {passwordVisibility, rightIcon, handlePasswordVisibility} =
    useTogglePasswordVisibility();

  const [refreshing, setRefreshing] = useState(false);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
  } = useForm<LoginFormValues>({
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  const isBusy = loading || isOpeningDashboard;

  useEffect(() => {
    if (token) {
      setIsOpeningDashboard(false);
    }
  }, [token]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      setIsOpeningDashboard(false);

      reset({
        phone: '',
        password: '',
      });
    } finally {
      setRefreshing(false);
    }
  }, [reset]);

  const normalizePhone = (value: string) => {
    let phone = value.trim().replace(/\D/g, '');

    if (phone.startsWith('0')) {
      phone = phone.slice(1);
    }

    if (phone.length === 9) {
      phone = `255${phone}`;
    }

    return phone;
  };

  const onSubmit = async (data: LoginFormValues) => {
    if (isBusy) {
      return;
    }

    const phone = normalizePhone(data.phone);

    if (!phone || !/^(255|254)\d{9}$/.test(phone)) {
      ToastAndroid.show('Invalid phone number format', ToastAndroid.SHORT);
      return;
    }

    if (!data.password.trim()) {
      ToastAndroid.show('Password is required', ToastAndroid.SHORT);
      return;
    }

    try {
      setIsOpeningDashboard(true);

      await dispatch(
        userLogin({
          phone,
          password: data.password,
        }),
      ).unwrap();

      ToastAndroid.show('Login successful', ToastAndroid.SHORT);

      /*
       * No manual navigation reset here.
       * Your root auth navigator should switch automatically when token is stored.
       */
    } catch (error: unknown) {
      setIsOpeningDashboard(false);

      const errorMessage =
        typeof error === 'string'
          ? error
          : error instanceof Error
            ? error.message
            : 'Login failed';

      ToastAndroid.show(errorMessage, ToastAndroid.SHORT);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <Container>
          <View style={styles.topSection}>
            <Image
              source={require('./../../../assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />

            <View style={styles.heroCard}>
              <View style={styles.heroBadge}>
                <View style={styles.heroBadgeDot} />
                <Text style={styles.heroBadgeText}>Welcome back</Text>
              </View>

              <Text style={styles.heroTitle}>Login</Text>

              <Text style={styles.heroSubtitle}>
                Sign in to continue accessing your health services and account
                securely.
              </Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <View style={styles.formInner}>
              {!!message && !isOpeningDashboard ? (
                <View style={styles.statusCard}>
                  <Text style={styles.statusText}>{message}</Text>
                </View>
              ) : null}

              <View style={styles.fieldBlock}>
                <Text style={styles.label}>Phone Number</Text>
                <Text style={styles.helperText}>
                  Enter your registered mobile number
                </Text>

                {isFocused ? (
                  <Controller
                    control={control}
                    name="phone"
                    rules={{required: true}}
                    render={({field: {onChange, value}}) => (
                      <PhoneInput
                        ref={phoneInput}
                        placeholder="712 345 678"
                        defaultValue={value}
                        defaultCode="TZ"
                        countryPickerProps={{
                          countryCodes: ['TZ', 'KE', 'UG', 'RW', 'BI'],
                        }}
                        layout="first"
                        onChangeFormattedText={onChange}
                        withDarkTheme={false}
                        withShadow={false}
                        disabled={isBusy}
                        containerStyle={styles.phoneInputContainer}
                        textContainerStyle={styles.phoneInputTextContainer}
                        textInputStyle={styles.phoneInputField}
                        codeTextStyle={styles.phoneCodeText}
                        flagButtonStyle={styles.countryButton}
                        textInputProps={{
                          keyboardType: 'phone-pad',
                          placeholderTextColor: '#94A3B8',
                          editable: !isBusy,
                        }}
                      />
                    )}
                  />
                ) : null}

                {errors.phone ? (
                  <Text style={styles.errorText}>
                    Phone number is required.
                  </Text>
                ) : null}
              </View>

              <View style={styles.fieldBlock}>
                <Text style={styles.label}>Password</Text>
                <Text style={styles.helperText}>
                  Enter your secure password
                </Text>

                <View style={styles.passwordInputContainer}>
                  <Controller
                    control={control}
                    name="password"
                    rules={{required: true}}
                    render={({field: {onChange, value}}) => (
                      <TextInput
                        style={styles.passwordInputField}
                        secureTextEntry={passwordVisibility}
                        placeholder="Enter password"
                        placeholderTextColor="#94A3B8"
                        onChangeText={onChange}
                        value={value}
                        editable={!isBusy}
                      />
                    )}
                  />

                  <TouchableOpacity
                    disabled={isBusy}
                    onPress={handlePasswordVisibility}
                    style={styles.eyeButton}>
                    <Icon
                      name={rightIcon as any}
                      size={20}
                      color={palette.primaryBlue}
                    />
                  </TouchableOpacity>
                </View>

                {errors.password ? (
                  <Text style={styles.errorText}>Password is required.</Text>
                ) : null}
              </View>

              <TouchableOpacity
                disabled={isBusy}
                onPress={() => navigation.navigate('ForgotPassword')}
                style={styles.forgotPasswordButton}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.loginButton,
                  isBusy && styles.loginButtonDisabled,
                ]}
                onPress={handleSubmit(onSubmit)}
                disabled={isBusy}
                activeOpacity={0.9}>
                {isBusy ? (
                  <>
                    <ActivityIndicator color={palette.white} />
                    <Text style={styles.loginButtonLoadingText}>
                      {isOpeningDashboard
                        ? 'Opening dashboard...'
                        : 'Signing in...'}
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={styles.loginButtonText}>Login</Text>
                    <Icon
                      name="arrow-right"
                      size={18}
                      color={palette.white}
                      style={styles.loginButtonIcon}
                    />
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                disabled={isBusy}
                onPress={() => navigation.navigate('Register')}
                style={styles.registerButton}>
                <Text style={styles.registerText}>
                  First time here?{' '}
                  <Text style={styles.registerAccent}>
                    Create your account
                  </Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Container>
      </ScrollView>

      {isOpeningDashboard ? (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <View style={styles.loadingIconWrap}>
              <ActivityIndicator color={palette.primaryBlue} size="small" />
            </View>

            <Text style={styles.loadingTitle}>Opening Dashboard</Text>
            <Text style={styles.loadingSubtitle}>
              Please wait while we prepare your health panel.
            </Text>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: palette.background,
    paddingBottom: 28,
  },
  topSection: {
    marginTop: 10,
    alignItems: 'center',
  },
  logo: {
    width: 120,
    height: 120,
    alignSelf: 'center',
    marginBottom: 10,
  },
  heroCard: {
    width: '92%',
    alignSelf: 'center',
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    paddingVertical: 22,
    paddingHorizontal: 22,
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightOrange,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 10,
  },
  heroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  heroBadgeText: {
    fontSize: 12,
    color: palette.primaryOrange,
    fontWeight: '800',
  },
  heroTitle: {
    fontSize: 28,
    color: palette.white,
    fontWeight: '800',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: '#DCE8FF',
    textAlign: 'center',
  },
  formCard: {
    width: '92%',
    alignSelf: 'center',
    marginTop: 20,
    backgroundColor: palette.white,
    borderRadius: 22,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  formInner: {
    width: '100%',
    alignSelf: 'center',
  },
  fieldBlock: {
    width: '100%',
    marginBottom: 14,
  },
  statusCard: {
    backgroundColor: palette.errorBg,
    borderWidth: 1,
    borderColor: '#FECDD3',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  statusText: {
    fontSize: 13,
    color: palette.errorText,
    fontWeight: '700',
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    color: palette.textDark,
    fontWeight: '700',
  },
  helperText: {
    marginTop: 4,
    marginBottom: 10,
    fontSize: 12,
    color: palette.textMuted,
  },
  phoneInputContainer: {
    width: '100%',
    height: 58,
    backgroundColor: palette.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    overflow: 'hidden',
  },
  phoneInputTextContainer: {
    backgroundColor: palette.white,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    paddingVertical: 0,
  },
  phoneInputField: {
    color: palette.textDark,
    fontSize: 16,
  },
  phoneCodeText: {
    color: palette.textDark,
    fontSize: 15,
  },
  countryButton: {
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  passwordInputContainer: {
    width: '100%',
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  passwordInputField: {
    flex: 1,
    color: palette.textDark,
    fontSize: 16,
    paddingVertical: 14,
  },
  eyeButton: {
    paddingLeft: 10,
    paddingVertical: 6,
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    color: palette.errorText,
  },
  forgotPasswordButton: {
    marginTop: 0,
    alignSelf: 'flex-end',
  },
  forgotPasswordText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.primaryOrange,
  },
  loginButton: {
    width: '100%',
    marginTop: 22,
    height: 56,
    borderRadius: 16,
    backgroundColor: palette.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: palette.primaryBlue,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  loginButtonDisabled: {
    opacity: 0.9,
  },
  loginButtonText: {
    color: palette.white,
    fontSize: 16,
    fontWeight: '800',
  },
  loginButtonLoadingText: {
    color: palette.white,
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 10,
  },
  loginButtonIcon: {
    marginLeft: 8,
  },
  registerButton: {
    marginTop: 22,
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    color: palette.primaryBlue,
    textAlign: 'center',
  },
  registerAccent: {
    color: palette.primaryOrange,
    fontWeight: '800',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingCard: {
    width: '100%',
    maxWidth: 330,
    backgroundColor: palette.white,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  loadingIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: palette.textDark,
  },
  loadingSubtitle: {
    marginTop: 6,
    fontSize: 12,
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});