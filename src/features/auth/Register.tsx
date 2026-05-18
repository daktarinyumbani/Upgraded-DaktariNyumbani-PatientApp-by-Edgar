import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ToastAndroid,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {useForm, Controller} from 'react-hook-form';
import {useSelector} from 'react-redux';
import PhoneInput from 'react-native-phone-number-input';
import DropDownPicker from 'react-native-dropdown-picker';
import {
  pick,
  types,
  type DocumentPickerResponse,
} from '@react-native-documents/picker';
import Pdf from 'react-native-pdf';
import storage from '@react-native-firebase/storage';
import RNFS from 'react-native-fs';

import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import {useAppDispatch, RootState} from '../../app/store';
import {userRegister} from './userSlice';

type AccountType =
  | 'patient'
  | 'wholesaler'
  | 'retailer'
  | 'dialysis'
  | 'insurance';

interface RegisterFormValues {
  phone: string;
  first_name: string;
  last_name: string;
  password: string;
  business_name: string;
}

const palette = {
  primaryBlue: '#1D4ED8',
  lightBlue: '#EAF2FF',
  primaryOrange: '#F97316',
  lightOrange: '#FFF1E8',
  white: '#FFFFFF',
  background: '#F7FAFF',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  errorBg: '#FFF1F2',
  errorText: '#DC2626',
  successBorder: '#D9E5F4',
  previewBg: '#F8FBFF',
  overlay: 'rgba(15, 23, 42, 0.28)',
};

const ArrowDownIcon = () => (
  <Icon name="chevron-down" size={18} color={palette.textMuted} />
);

const ArrowUpIcon = () => (
  <Icon name="chevron-up" size={18} color={palette.textMuted} />
);

const TickIcon = () => (
  <Icon name="check" size={16} color={palette.primaryBlue} />
);

const accountItems = [
  {label: 'Patient/User', value: 'patient'},
  {label: 'Wholesaler', value: 'wholesaler'},
  {label: 'Retailer', value: 'retailer'},
  {label: 'Dialysis', value: 'dialysis'},
  {label: 'Insurance agency', value: 'insurance'},
];

const RegisterScreen = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const {loading} = useSelector((state: RootState) => state.user);

  const {passwordVisibility, rightIcon, handlePasswordVisibility} =
    useTogglePasswordVisibility();

  const phoneInput = useRef<PhoneInput>(null);

  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const [accountType, setAccountType] = useState<AccountType | null>(null);
  const [items, setItems] = useState(accountItems);
  const [showUploadView, setShowUploadView] = useState(false);
  const [fileDoc, setFileDoc] = useState<DocumentPickerResponse[] | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);

  const isBusy = loading || uploadingDoc || isNavigating;

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
  } = useForm<RegisterFormValues>({
    defaultValues: {
      phone: '',
      first_name: '',
      last_name: '',
      password: '',
      business_name: '',
    },
  });

  useEffect(() => {
    if (message) {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  }, [message]);

  const showTempMessage = (msg: string) => {
    setMessage(msg);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const normalizePhone = (phone: string) => {
    let value = phone.replace(/\D/g, '');

    if (value.startsWith('0')) {
      value = value.slice(1);
    }

    if (value.length === 9) {
      value = `255${value}`;
    }

    return value;
  };

  const onAccountChange = (value: string | null) => {
    const nextAccount = value as AccountType | null;

    setAccountType(nextAccount);
    setShowUploadView(nextAccount !== null && nextAccount !== 'patient');

    if (nextAccount === 'patient') {
      setFileDoc(null);
    }
  };

  const makeId = (length: number) => {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';

    for (let i = 0; i < length; i += 1) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return result;
  };

  const getPathForFirebaseStorage = async (uri: string) => {
    if (uri.startsWith('file://')) {
      return uri.replace('file://', '');
    }

    const tempPath = `${RNFS.TemporaryDirectoryPath}/${makeId(10)}`;
    await RNFS.copyFile(uri, tempPath);
    return tempPath;
  };

  const requestStoragePermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    if (Platform.Version >= 33) {
      return true;
    }

    const readPermission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
    );

    const writePermission = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
    );

    return (
      readPermission === PermissionsAndroid.RESULTS.GRANTED &&
      writePermission === PermissionsAndroid.RESULTS.GRANTED
    );
  };

  const removeAttachment = () => {
    setFileDoc(null);
  };

  const selectFileDoc = async () => {
    if (isBusy) {
      return;
    }

    try {
      const result = await pick({
        type: [types.images, types.pdf],
        allowMultiSelection: false,
      });

      setFileDoc(result);
    } catch (error: unknown) {
      if (error instanceof Error) {
        showTempMessage(error.message);
        return;
      }

      if (typeof error === 'string') {
        showTempMessage(error);
        return;
      }

      showTempMessage('Unexpected error occurred.');
    }
  };

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      setMessage('');
      setOpen(false);
      setAccountType(null);
      setShowUploadView(false);
      setFileDoc(null);
      setUploadingDoc(false);
      setIsNavigating(false);

      reset({
        phone: '',
        first_name: '',
        last_name: '',
        password: '',
        business_name: '',
      });
    } finally {
      setRefreshing(false);
    }
  }, [reset]);

  const navigateToLogin = useCallback(() => {
    navigation.reset({
      index: 0,
      routes: [{name: 'Login'}],
    });
  }, [navigation]);

  const uploadBusinessDocument = async () => {
    if (!fileDoc?.length) {
      throw new Error('Authorization permit is required for this account type.');
    }

    const hasPermission = await requestStoragePermission();

    if (!hasPermission) {
      throw new Error('Storage permissions are required.');
    }

    setUploadingDoc(true);

    try {
      const selectedFile = fileDoc[0];
      const fileExt = selectedFile.type?.split('/').pop() || 'pdf';
      const fileName = `${makeId(10)}.${fileExt}`;
      const fileUri = await getPathForFirebaseStorage(selectedFile.uri);

      const storageRef = storage().ref(`businesses/docs/${fileName}`);

      await storageRef.putFile(fileUri);

      const docUrl = await storageRef.getDownloadURL();

      return {
        doc_url: docUrl,
        doc_type: selectedFile.type || fileExt,
      };
    } finally {
      setUploadingDoc(false);
    }
  };

  const onSubmit = async (data: RegisterFormValues) => {
  if (isBusy) {
    return;
  }

  setMessage('');

  if (!accountType) {
    showTempMessage('Please select an account type.');
    return;
  }

  const phone = normalizePhone(data.phone);

  if (!/^(255|254)\d{9}$/.test(phone)) {
    showTempMessage('Invalid phone number format.');
    return;
  }

  if (!data.first_name.trim()) {
    showTempMessage('First name is required.');
    return;
  }

  if (!data.last_name.trim()) {
    showTempMessage('Last name is required.');
    return;
  }

  if (!data.password.trim() || data.password.length < 8) {
    showTempMessage('Password must be at least 8 characters.');
    return;
  }

  const payload: any = {
    first_name: data.first_name.trim(),
    last_name: data.last_name.trim(),
    phone,
    password: data.password,
    account: accountType,
  };

  if (accountType !== 'patient') {
    if (!data.business_name.trim()) {
      showTempMessage('Business name is required.');
      return;
    }

    payload.business_name = data.business_name.trim();

    try {
      const uploadedDocument = await uploadBusinessDocument();

      payload.doc_url = uploadedDocument.doc_url;
      payload.doc_type = uploadedDocument.doc_type;
    } catch (error: any) {
      setIsNavigating(false);
      showTempMessage(error?.message || 'Document upload failed.');
      return;
    }
  }

  try {
    setIsNavigating(true);

    await dispatch(userRegister(payload)).unwrap();

    ToastAndroid.show('Registered successfully!', ToastAndroid.SHORT);

    reset({
      phone: '',
      first_name: '',
      last_name: '',
      password: '',
      business_name: '',
    });

    setAccountType(null);
    setShowUploadView(false);
    setFileDoc(null);
    setOpen(false);

    requestAnimationFrame(() => {
      navigateToLogin();
    });
  } catch (error: any) {
    setIsNavigating(false);

    if (typeof error === 'string') {
      if (error.includes('already been taken')) {
        showTempMessage(
          'This phone number is already registered for this account type.',
        );
        return;
      }

      if (error.includes('already uses this password')) {
        showTempMessage(
          'This phone number already uses this password on another account. Please use a different password.',
        );
        return;
      }

      showTempMessage(error);
      return;
    }

    const validationErrors =
      error?.errors || error?.data?.errors || error?.response?.data?.errors;

    if (validationErrors) {
      const messages = Object.values(validationErrors).flat().join('\n');
      showTempMessage(messages || 'Validation failed.');
      return;
    }

    const errorMessage =
      error?.message ||
      error?.data?.message ||
      error?.response?.data?.message ||
      error?.error ||
      'Registration failed. Please try again.';

    if (errorMessage.includes('already been taken')) {
      showTempMessage(
        'This phone number is already registered for this account type.',
      );
      return;
    }

    if (errorMessage.includes('already uses this password')) {
      showTempMessage(
        'This phone number already uses this password on another account. Please use a different password.',
      );
      return;
    }

    showTempMessage(errorMessage);
  }
};

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.screenContent}>
        <View style={styles.topSection}>
          <Image
            source={require('../../../assets/images/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.heroCard}>
            <View style={styles.heroBadge}>
              <View style={styles.heroBadgeDot} />
              <Text style={styles.heroBadgeText}>Join us today</Text>
            </View>

            <Text style={styles.heroTitle}>Create Account</Text>

            <Text style={styles.heroSubtitle}>
              Register to access health services, secure consultations, and
              account features.
            </Text>
          </View>
        </View>

        <View style={[styles.formCard, open && styles.formCardDropdownOpen]}>
          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formScrollContent}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }>
            {!!message && !isNavigating ? (
              <View style={styles.statusCard}>
                <Text style={styles.statusText}>{message}</Text>
              </View>
            ) : null}

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Phone Number</Text>
              <Text style={styles.helperText}>
                Enter your active mobile number
              </Text>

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
                    layout="first"
                    onChangeFormattedText={onChange}
                    countryPickerProps={{
                      countryCodes: ['TZ', 'KE', 'UG', 'RW', 'BI'],
                    }}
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
                    disabled={isBusy}
                    withDarkTheme={false}
                    withShadow={false}
                  />
                )}
              />

              {errors.phone ? (
                <Text style={styles.errorText}>Phone number is required.</Text>
              ) : null}
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>First Name</Text>
              <Text style={styles.helperText}>Enter your given name</Text>

              <Controller
                control={control}
                name="first_name"
                rules={{required: true, maxLength: 50}}
                render={({field: {onChange, value}}) => (
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter first name"
                    placeholderTextColor="#94A3B8"
                    value={value}
                    onChangeText={onChange}
                    editable={!isBusy}
                  />
                )}
              />

              {errors.first_name ? (
                <Text style={styles.errorText}>First name is required.</Text>
              ) : null}
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Last Name</Text>
              <Text style={styles.helperText}>Enter your family name</Text>

              <Controller
                control={control}
                name="last_name"
                rules={{required: true, maxLength: 50}}
                render={({field: {onChange, value}}) => (
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter last name"
                    placeholderTextColor="#94A3B8"
                    value={value}
                    onChangeText={onChange}
                    editable={!isBusy}
                  />
                )}
              />

              {errors.last_name ? (
                <Text style={styles.errorText}>Last name is required.</Text>
              ) : null}
            </View>

            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Password</Text>
              <Text style={styles.helperText}>Create a secure password</Text>

              <View style={styles.passwordInputContainer}>
                <Controller
                  control={control}
                  name="password"
                  rules={{required: true, minLength: 8}}
                  render={({field: {onChange, value}}) => (
                    <TextInput
                      style={styles.passwordInputField}
                      secureTextEntry={passwordVisibility}
                      placeholder="Enter password"
                      placeholderTextColor="#94A3B8"
                      value={value}
                      onChangeText={onChange}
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
                <Text style={styles.errorText}>
                  Password is required and must be at least 8 characters.
                </Text>
              ) : null}
            </View>

            <View style={[styles.fieldBlock, styles.dropdownFieldBlock]}>
              <Text style={styles.label}>Account Type</Text>
              <Text style={styles.helperText}>
                Select the type of account you want to create
              </Text>

              <View style={styles.dropdownWrapper}>
                <DropDownPicker
                  open={open}
                  value={accountType}
                  items={items}
                  setOpen={setOpen}
                  setItems={setItems}
                  disabled={isBusy}
                  setValue={callback => {
                    const nextValue =
                      typeof callback === 'function'
                        ? callback(accountType)
                        : callback;

                    onAccountChange(nextValue as string | null);
                  }}
                  placeholder="Select account"
                  placeholderStyle={styles.dropdownPlaceholder}
                  textStyle={styles.dropdownText}
                  labelStyle={styles.dropdownText}
                  style={styles.dropdown}
                  dropDownContainerStyle={styles.dropdownContainer}
                  listItemLabelStyle={styles.dropdownItemLabel}
                  selectedItemLabelStyle={styles.dropdownSelectedLabel}
                  listMode="SCROLLVIEW"
                  ArrowDownIconComponent={ArrowDownIcon}
                  ArrowUpIconComponent={ArrowUpIcon}
                  TickIconComponent={TickIcon}
                  zIndex={5000}
                  zIndexInverse={1000}
                />
              </View>
            </View>

            {showUploadView ? (
              <View>
                <View style={styles.fieldBlock}>
                  <Text style={styles.label}>Business Name</Text>
                  <Text style={styles.helperText}>
                    Enter the registered business name
                  </Text>

                  <Controller
                    control={control}
                    name="business_name"
                    rules={{
                      validate: value => {
                        if (accountType !== 'patient' && !value?.trim()) {
                          return false;
                        }

                        return true;
                      },
                      maxLength: 100,
                    }}
                    render={({field: {onChange, value}}) => (
                      <TextInput
                        style={styles.textInput}
                        placeholder="Enter business name"
                        placeholderTextColor="#94A3B8"
                        value={value}
                        onChangeText={onChange}
                        editable={!isBusy}
                      />
                    )}
                  />

                  {errors.business_name ? (
                    <Text style={styles.errorText}>
                      Business name is required.
                    </Text>
                  ) : null}
                </View>

                <View style={styles.fieldBlock}>
                  <Text style={styles.label}>Authorization Permit</Text>
                  <Text style={styles.helperText}>
                    Upload a permit image or PDF document
                  </Text>

                  <View style={styles.uploadCard}>
                    <View style={styles.uploadTextWrap}>
                      <Text style={styles.uploadTitle}>
                        {fileDoc
                          ? 'File attached successfully'
                          : 'No file attached yet'}
                      </Text>

                      <Text style={styles.uploadSubtext}>
                        {fileDoc
                          ? fileDoc[0]?.name || 'Selected document'
                          : 'Attach authorization permit'}
                      </Text>
                    </View>

                    <View style={styles.uploadActionRow}>
                      <TouchableOpacity
                        style={[
                          styles.uploadButton,
                          (fileDoc || isBusy) && styles.uploadButtonDisabled,
                        ]}
                        onPress={selectFileDoc}
                        disabled={!!fileDoc || isBusy}>
                        <Text style={styles.uploadButtonText}>
                          {fileDoc ? 'Attached' : 'Attach'}
                        </Text>
                      </TouchableOpacity>

                      {fileDoc ? (
                        <TouchableOpacity
                          disabled={isBusy}
                          style={styles.changeButton}
                          onPress={removeAttachment}>
                          <Text style={styles.changeButtonText}>Change</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>

                  {fileDoc ? (
                    <View style={styles.previewCard}>
                      {fileDoc[0].type === 'application/pdf' ? (
                        <Pdf
                          source={{uri: fileDoc[0].uri}}
                          style={styles.previewFile}
                          maxScale={3}
                        />
                      ) : (
                        <Image
                          source={{uri: fileDoc[0].uri}}
                          style={styles.previewFile}
                        />
                      )}
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}

            <TouchableOpacity
              style={[
                styles.registerButton,
                isBusy && styles.registerButtonDisabled,
              ]}
              onPress={handleSubmit(onSubmit)}
              disabled={isBusy}
              activeOpacity={0.9}>
              {isBusy ? (
                <>
                  <ActivityIndicator color={palette.white} />
                  <Text style={styles.registerButtonLoadingText}>
                    {uploadingDoc
                      ? 'Uploading document...'
                      : isNavigating
                        ? 'Opening login...'
                        : 'Creating account...'}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.registerButtonText}>Register</Text>
                  <Icon
                    name="arrow-right"
                    size={18}
                    color={palette.white}
                    style={styles.registerButtonIcon}
                  />
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              disabled={isBusy}
              onPress={() => navigation.navigate('Login')}
              style={styles.loginLinkButton}>
              <Text style={styles.loginLinkText}>
                Already have an account?{' '}
                <Text style={styles.loginLinkAccent}>Login</Text>
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      {isNavigating || uploadingDoc ? (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <View style={styles.loadingIconWrap}>
              <ActivityIndicator color={palette.primaryBlue} size="small" />
            </View>

            <Text style={styles.loadingTitle}>
              {uploadingDoc ? 'Uploading Document' : 'Creating Account'}
            </Text>

            <Text style={styles.loadingSubtitle}>
              {uploadingDoc
                ? 'Please wait while we securely upload your permit.'
                : 'Please wait while we prepare your health account.'}
            </Text>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  screenContent: {
    flex: 1,
    backgroundColor: palette.background,
    paddingBottom: 16,
  },
  topSection: {
    alignItems: 'center',
    paddingTop: 8,
  },
  logo: {
    width: 112,
    height: 112,
    alignSelf: 'center',
    marginBottom: 8,
  },
  heroCard: {
    width: '92%',
    alignSelf: 'center',
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    paddingVertical: 20,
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
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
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
    color: palette.primaryOrange,
    fontSize: 12,
    fontWeight: '800',
  },
  heroTitle: {
    fontSize: 27,
    color: palette.white,
    fontWeight: '800',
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
    flex: 1,
    width: '92%',
    alignSelf: 'center',
    marginTop: 18,
    backgroundColor: palette.white,
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    overflow: 'visible',
    zIndex: 1,
  },
  formCardDropdownOpen: {
    zIndex: 5000,
    elevation: 5000,
  },
  formScroll: {
    flex: 1,
  },
  formScrollContent: {
    paddingBottom: 22,
  },
  fieldBlock: {
    width: '100%',
    marginBottom: 14,
  },
  dropdownFieldBlock: {
    zIndex: 5000,
    elevation: 5000,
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
  textInput: {
    width: '100%',
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: palette.textDark,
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
  dropdownWrapper: {
    width: '100%',
    zIndex: 5000,
    elevation: 5000,
  },
  dropdown: {
    minHeight: 58,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    backgroundColor: palette.white,
    paddingHorizontal: 6,
  },
  dropdownContainer: {
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    borderRadius: 16,
    backgroundColor: palette.white,
    overflow: 'hidden',
  },
  dropdownPlaceholder: {
    color: '#94A3B8',
    fontSize: 14,
  },
  dropdownText: {
    fontSize: 14,
    color: palette.textDark,
  },
  dropdownItemLabel: {
    color: palette.textDark,
  },
  dropdownSelectedLabel: {
    color: palette.primaryBlue,
    fontWeight: '700',
  },
  uploadCard: {
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    borderRadius: 16,
    backgroundColor: palette.previewBg,
    padding: 14,
  },
  uploadTextWrap: {
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.textDark,
    marginBottom: 4,
  },
  uploadSubtext: {
    fontSize: 12,
    color: palette.textMuted,
  },
  uploadActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButton: {
    height: 42,
    borderRadius: 12,
    backgroundColor: palette.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  uploadButtonDisabled: {
    opacity: 0.75,
  },
  uploadButtonText: {
    color: palette.white,
    fontSize: 13,
    fontWeight: '700',
  },
  changeButton: {
    marginLeft: 16,
    paddingVertical: 8,
  },
  changeButtonText: {
    color: palette.primaryOrange,
    fontSize: 13,
    fontWeight: '700',
  },
  previewCard: {
    marginTop: 14,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.successBorder,
    backgroundColor: palette.white,
  },
  previewFile: {
    width: '100%',
    height: 220,
    backgroundColor: '#F8FAFC',
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    color: palette.errorText,
  },
  registerButton: {
    width: '100%',
    marginTop: 8,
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
  registerButtonDisabled: {
    opacity: 0.9,
  },
  registerButtonText: {
    color: palette.white,
    fontSize: 16,
    fontWeight: '800',
  },
  registerButtonLoadingText: {
    color: palette.white,
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 10,
  },
  registerButtonIcon: {
    marginLeft: 8,
  },
  loginLinkButton: {
    marginTop: 18,
    alignItems: 'center',
  },
  loginLinkText: {
    fontSize: 14,
    color: palette.primaryBlue,
    textAlign: 'center',
  },
  loginLinkAccent: {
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