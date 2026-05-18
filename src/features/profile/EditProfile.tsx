import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Image,
  Alert,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  ToastAndroid,
  KeyboardAvoidingView,
} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {useSelector} from 'react-redux';
import PhoneInput from 'react-native-phone-number-input';
import Pdf from 'react-native-pdf';
import {
  pick,
  isErrorWithCode,
  errorCodes,
  type DocumentPickerResponse,
} from '@react-native-documents/picker';
import {firebase} from '@react-native-firebase/storage';
import RNFetchBlob from 'rn-fetch-blob';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import {RootState, useAppDispatch} from '../../app/store';
import {userUpdateProfile} from '../auth/userSlice';

type EditProfileBusiness = {
  id?: number | string;
  name?: string;
  phone?: string;
  bio?: string;
  doc_url?: string;
  business_type?: string;
  type?: string;
  active?: number | boolean;
  address?: string;
  [key: string]: any;
};

type EditProfileUser = {
  id?: number | string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  account?: string;
  email?: string;
  business?: EditProfileBusiness | null;
  [key: string]: any;
};

type EditProfileUserState = {
  user: EditProfileUser | null;
  loading: boolean;
  status?: string;
  [key: string]: any;
};

type EditProfileFormValues = {
  phone: string;
  first_name: string;
  last_name: string;
  business_name: string;
  business_phone: string;
  bio: string;
};

const palette = {
  primary: '#1D4ED8',
  primarySoft: '#EAF2FF',
  orange: '#F97316',
  orangeSoft: '#FFF1E8',
  green: '#16A34A',
  greenSoft: '#EAFBF1',
  red: '#DC2626',
  redSoft: '#FFF1F2',
  background: '#F7FAFF',
  card: '#FFFFFF',
  text: '#102A43',
  muted: '#6B7A90',
  border: '#E6EDF7',
  softBorder: '#EEF4FC',
  white: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.28)',
};

const formatAccountLabel = (value?: string) => {
  if (!value) {
    return 'Business Account';
  }

  return value
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
};

const normalizePhone = (value?: string) => {
  let phone = String(value ?? '').replace(/\D/g, '');

  if (phone.startsWith('0')) {
    phone = phone.slice(1);
  }

  if (phone.length === 9) {
    phone = `255${phone}`;
  }

  return phone;
};

const getLocalPhone = (value?: string) => {
  const phone = String(value ?? '').replace(/\D/g, '');

  if (phone.startsWith('255')) {
    return phone.slice(3);
  }

  if (phone.startsWith('0')) {
    return phone.slice(1);
  }

  return phone;
};

const makeId = (length: number) => {
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

  let result = '';

  for (let i = 0; i < length; i += 1) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }

  return result;
};

const EditProfile = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const phoneInput = useRef<PhoneInput>(null);
  const businessPhoneInput = useRef<PhoneInput>(null);

  const userState = useSelector(
    (state: RootState) => state.user as EditProfileUserState,
  );

  const {loading} = userState;
  const status = userState.status ?? '';
  const user = userState.user;

  const business = user?.business ?? null;
  const accountType = user?.account ?? business?.business_type ?? business?.type ?? '';
  const businessTypeLabel = formatAccountLabel(accountType);

  const existingDocUrl = business?.doc_url ?? '';

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');
  const [fileDoc, setFileDoc] = useState<DocumentPickerResponse[] | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
  } = useForm<EditProfileFormValues>({
    defaultValues: {
      phone: '',
      first_name: '',
      last_name: '',
      business_name: '',
      business_phone: '',
      bio: '',
    },
  });

  const isBusy = loading || uploadingDoc;

  useEffect(() => {
    reset({
      phone: getLocalPhone(user?.phone),
      first_name: user?.first_name ?? '',
      last_name: user?.last_name ?? '',
      business_name: business?.name ?? '',
      business_phone: getLocalPhone(business?.phone),
      bio: business?.bio ?? '',
    });
  }, [reset, user, business]);

  useEffect(() => {
    if (status !== '') {
      setMessageType('error');
      setMessage(status);
    }
  }, [status]);

  const showTempMessage = (
    text: string,
    type: 'error' | 'success' = 'error',
  ) => {
    setMessageType(type);
    setMessage(text);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const selectedDoc = fileDoc?.[0] ?? null;

  const previewDocUri = selectedDoc?.uri || existingDocUrl;

  const isPreviewPdf = useMemo(() => {
    if (selectedDoc?.type) {
      return selectedDoc.type === 'application/pdf';
    }

    return existingDocUrl.toLowerCase().includes('.pdf');
  }, [selectedDoc, existingDocUrl]);

  const requestStoragePermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    if (Platform.Version >= 33) {
      return true;
    }

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      {
        title: 'Storage Permission',
        message: 'The app needs storage permission to upload files.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      },
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const getPathForFirebaseStorage = async (uri: string) => {
    if (Platform.OS === 'ios') {
      return uri;
    }

    if (uri.startsWith('file://')) {
      return uri.replace('file://', '');
    }

    const stat = await RNFetchBlob.fs.stat(uri);
    return stat.path;
  };

  const selectFileDoc = async () => {
    if (isBusy) {
      return;
    }

    try {
      const result = await pick({
        type: ['image/*', 'application/pdf'],
        allowMultiSelection: false,
      });

      setFileDoc(result);
    } catch (error) {
      if (
        isErrorWithCode(error) &&
        error.code === errorCodes.OPERATION_CANCELED
      ) {
        return;
      }

      Alert.alert('Upload Error', 'Unable to select document.');
      console.log(error);
    }
  };

  const removeAttachment = () => {
    setFileDoc(null);
  };

  const uploadBusinessDocument = async () => {
    if (!selectedDoc) {
      return existingDocUrl || null;
    }

    const hasPermission = await requestStoragePermission();

    if (!hasPermission) {
      throw new Error('Storage permission is required to upload documents.');
    }

    const fileExtension = selectedDoc.type?.split('/').pop() ?? 'jpg';
    const fileName = `${makeId(10)}.${fileExtension}`;
    const storageRef = firebase.storage().ref(`businesses/docs/${fileName}`);
    const fileUri = await getPathForFirebaseStorage(selectedDoc.uri);

    setUploadingDoc(true);

    try {
      await storageRef.putFile(fileUri);
      return await storageRef.getDownloadURL();
    } finally {
      setUploadingDoc(false);
    }
  };

 const onSubmit = async (data: EditProfileFormValues) => {
  if (isBusy) {
    return;
  }

  if (!user?.id) {
    showTempMessage('User information is missing. Please login again.');
    return;
  }

  if (!business?.id) {
    showTempMessage('Business information is missing.');
    return;
  }

  const phone = normalizePhone(data.phone);
  const businessPhone = normalizePhone(data.business_phone);

  if (!/^(255|254)\d{9}$/.test(phone)) {
    showTempMessage('Please enter a valid personal phone number.');
    return;
  }

  if (!/^(255|254)\d{9}$/.test(businessPhone)) {
    showTempMessage('Please enter a valid business phone number.');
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

  if (!data.business_name.trim()) {
    showTempMessage('Business name is required.');
    return;
  }

  try {
    setMessage('');

    const docUrl = await uploadBusinessDocument();

    const payload = {
      user_id: user.id,
      business_id: business.id,
      account: accountType,
      phone,
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      business_name: data.business_name.trim(),
      business_phone: businessPhone,
      bio: data.bio.trim(),
      doc_url: docUrl,
    };

    await dispatch(userUpdateProfile(payload)).unwrap();

    ToastAndroid.show('Profile updated successfully.', ToastAndroid.SHORT);
    showTempMessage('Profile updated successfully.', 'success');
    setFileDoc(null);

    if (navigation?.goBack) {
      navigation.goBack();
    }
  } catch (error: any) {
    const errorMessage =
      typeof error === 'string'
        ? error
        : error?.message || 'Unable to update profile. Please try again.';

    showTempMessage(errorMessage);
  }
};
  const renderInput = ({
    title,
    helper,
    name,
    placeholder,
    icon,
  }: {
    title: string;
    helper: string;
    name: keyof EditProfileFormValues;
    placeholder: string;
    icon: string;
  }) => (
    <View style={styles.fieldBlock}>
      <View style={styles.labelRow}>
        <View style={styles.labelIcon}>
          <Icon name={icon as any} size={16} color={palette.primary} />
        </View>

        <View style={styles.labelInfo}>
          <Text style={styles.label}>{title}</Text>
          <Text style={styles.helperText}>{helper}</Text>
        </View>
      </View>

      <Controller
        control={control}
        name={name}
        rules={{
          required: `${title} is required.`,
          maxLength: {
            value: 80,
            message: `${title} is too long.`,
          },
        }}
        render={({field: {onChange, onBlur, value}}) => (
          <TextInput
            style={[
              styles.textInput,
              errors[name] ? styles.textInputError : null,
            ]}
            placeholder={placeholder}
            placeholderTextColor="#94A3B8"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            editable={!isBusy}
          />
        )}
      />

      {errors[name] ? (
        <Text style={styles.errorText}>
          {String(errors[name]?.message || `${title} is required.`)}
        </Text>
      ) : null}
    </View>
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
          <View style={styles.headerCard}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerEyebrow}>Business Profile</Text>
                <Text style={styles.headerTitle}>Edit Profile</Text>
              </View>

              <View style={styles.headerIcon}>
                <Icon name="edit-3" size={24} color={palette.white} />
              </View>
            </View>

            <Text style={styles.headerSubtitle}>
              Update your business identity, contact information, biography,
              and authorization document.
            </Text>

            <View style={styles.headerStatusRow}>
              <View style={styles.liveDot} />
              <Text style={styles.headerStatusText}>{businessTypeLabel}</Text>
            </View>
          </View>

          {!!message ? (
            <View
              style={[
                styles.statusCard,
                messageType === 'success'
                  ? styles.successStatusCard
                  : styles.errorStatusCard,
              ]}>
              <View style={styles.statusIcon}>
                <Icon
                  name={messageType === 'success' ? 'check-circle' : 'info'}
                  size={18}
                  color={messageType === 'success' ? palette.green : palette.red}
                />
              </View>

              <Text
                style={[
                  styles.statusText,
                  messageType === 'success'
                    ? styles.successStatusText
                    : styles.errorStatusText,
                ]}>
                {message}
              </Text>
            </View>
          ) : null}

          <View style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Icon name="user" size={18} color={palette.primary} />
              </View>

              <View>
                <Text style={styles.sectionTitle}>Personal Information</Text>
                <Text style={styles.sectionSubtitle}>
                  Basic account details
                </Text>
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <View style={styles.labelRow}>
                <View style={styles.labelIcon}>
                  <Icon name="phone" size={16} color={palette.primary} />
                </View>

                <View style={styles.labelInfo}>
                  <Text style={styles.label}>Phone</Text>
                  <Text style={styles.helperText}>
                    Enter your active mobile number
                  </Text>
                </View>
              </View>

              <Controller
                control={control}
                name="phone"
                rules={{required: 'Phone number is required.'}}
                render={({field: {onChange, value}}) => (
                  <PhoneInput
                    ref={phoneInput}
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

              {errors.phone ? (
                <Text style={styles.errorText}>
                  {String(errors.phone.message || 'Phone number is required.')}
                </Text>
              ) : null}
            </View>

            {renderInput({
              title: 'First Name',
              helper: 'Update your given name',
              name: 'first_name',
              placeholder: 'Enter first name',
              icon: 'user',
            })}

            {renderInput({
              title: 'Last Name',
              helper: 'Update your family name',
              name: 'last_name',
              placeholder: 'Enter last name',
              icon: 'user-check',
            })}
          </View>

          <View style={styles.formCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconOrange}>
                <Icon name="briefcase" size={18} color={palette.orange} />
              </View>

              <View>
                <Text style={styles.sectionTitle}>Business Information</Text>
                <Text style={styles.sectionSubtitle}>
                  Business contact and public details
                </Text>
              </View>
            </View>

            {renderInput({
              title: 'Business Name',
              helper: 'Official registered business name',
              name: 'business_name',
              placeholder: 'Enter business name',
              icon: 'home',
            })}

            <View style={styles.fieldBlock}>
              <View style={styles.labelRow}>
                <View style={styles.labelIcon}>
                  <Icon name="phone-call" size={16} color={palette.primary} />
                </View>

                <View style={styles.labelInfo}>
                  <Text style={styles.label}>Business Phone</Text>
                  <Text style={styles.helperText}>
                    Public business phone number
                  </Text>
                </View>
              </View>

              <Controller
                control={control}
                name="business_phone"
                rules={{required: 'Business phone is required.'}}
                render={({field: {onChange, value}}) => (
                  <PhoneInput
                    ref={businessPhoneInput}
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

              {errors.business_phone ? (
                <Text style={styles.errorText}>
                  {String(
                    errors.business_phone.message ||
                      'Business phone is required.',
                  )}
                </Text>
              ) : null}
            </View>

            <View style={styles.fieldBlock}>
              <View style={styles.labelRow}>
                <View style={styles.labelIcon}>
                  <Icon name="file-text" size={16} color={palette.primary} />
                </View>

                <View style={styles.labelInfo}>
                  <Text style={styles.label}>Biography</Text>
                  <Text style={styles.helperText}>
                    Short description about your business
                  </Text>
                </View>
              </View>

              <Controller
                control={control}
                name="bio"
                rules={{
                  maxLength: {
                    value: 500,
                    message: 'Biography should not exceed 500 characters.',
                  },
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={[
                      styles.textAreaInput,
                      errors.bio ? styles.textInputError : null,
                    ]}
                    placeholder="Enter business biography"
                    placeholderTextColor="#94A3B8"
                    multiline
                    textAlignVertical="top"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    editable={!isBusy}
                  />
                )}
              />

              {errors.bio ? (
                <Text style={styles.errorText}>
                  {String(errors.bio.message || 'Invalid biography.')}
                </Text>
              ) : null}
            </View>
          </View>

          <View style={styles.formCard}>
            <View style={styles.documentHeader}>
              <View style={styles.sectionHeaderNoMargin}>
                <View style={styles.sectionIconGreen}>
                  <Icon name="file" size={18} color={palette.green} />
                </View>

                <View>
                  <Text style={styles.sectionTitle}>Authorization Permit</Text>
                  <Text style={styles.sectionSubtitle}>
                    Upload image or PDF document
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.uploadCard}>
              <View style={styles.uploadIconWrap}>
                <Icon
                  name={previewDocUri ? 'check-circle' : 'upload-cloud'}
                  size={22}
                  color={previewDocUri ? palette.green : palette.primary}
                />
              </View>

              <View style={styles.uploadInfo}>
                <Text style={styles.uploadTitle}>
                  {selectedDoc
                    ? 'New file selected'
                    : existingDocUrl
                      ? 'Existing document attached'
                      : 'No document attached'}
                </Text>

                <Text style={styles.uploadSubtitle}>
                  {selectedDoc?.name ||
                    (existingDocUrl
                      ? 'Tap change to replace document'
                      : 'Attach authorization permit')}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.attachButton}
                disabled={isBusy}
                onPress={selectFileDoc}>
                <Text style={styles.attachButtonText}>
                  {previewDocUri ? 'Change' : 'Attach'}
                </Text>
              </TouchableOpacity>
            </View>

            {selectedDoc ? (
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.removeButton}
                disabled={isBusy}
                onPress={removeAttachment}>
                <Icon name="x-circle" size={16} color={palette.red} />
                <Text style={styles.removeButtonText}>Remove selected file</Text>
              </TouchableOpacity>
            ) : null}

            {previewDocUri ? (
              <View style={styles.docPreviewCard}>
                {isPreviewPdf ? (
                  <Pdf
                    source={{uri: previewDocUri}}
                    style={styles.docPreview}
                    maxScale={3}
                    trustAllCerts={false}
                  />
                ) : (
                  <Image
                    source={{uri: previewDocUri}}
                    style={styles.docPreview}
                    resizeMode="cover"
                  />
                )}
              </View>
            ) : (
              <View style={styles.emptyDocumentCard}>
                <View style={styles.emptyDocumentIcon}>
                  <Icon name="file-minus" size={24} color={palette.primary} />
                </View>

                <Text style={styles.emptyDocumentTitle}>
                  No document uploaded
                </Text>
                <Text style={styles.emptyDocumentText}>
                  Your authorization permit preview will appear here after
                  upload.
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            disabled={isBusy}
            style={[styles.submitButton, isBusy && styles.submitButtonBusy]}
            onPress={handleSubmit(onSubmit)}>
            {isBusy ? (
              <>
                <ActivityIndicator color={palette.white} />
                <Text style={styles.submitButtonText}>
                  {uploadingDoc ? 'Uploading document...' : 'Updating profile...'}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.submitButtonText}>Update Profile</Text>
                <Icon
                  name="arrow-right"
                  size={18}
                  color={palette.white}
                  style={styles.submitButtonIcon}
                />
              </>
            )}
          </TouchableOpacity>
        </ScrollView>

        {isBusy ? (
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingCard}>
              <View style={styles.loadingIconWrap}>
                <ActivityIndicator color={palette.primary} />
              </View>

              <Text style={styles.loadingTitle}>
                {uploadingDoc ? 'Uploading Document' : 'Updating Profile'}
              </Text>
              <Text style={styles.loadingSubtitle}>
                Please wait while we securely save your business profile.
              </Text>
            </View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default EditProfile;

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
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 36,
  },
  headerCard: {
    backgroundColor: palette.primary,
    borderRadius: 28,
    padding: 22,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 8},
    elevation: 6,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerEyebrow: {
    color: '#BFDBFE',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  headerTitle: {
    color: palette.white,
    fontSize: 24,
    fontWeight: '900',
    maxWidth: 230,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSubtitle: {
    marginTop: 14,
    color: '#E0ECFF',
    fontSize: 13,
    lineHeight: 20,
  },
  headerStatusRow: {
    marginTop: 18,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },
  headerStatusText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '800',
  },
  statusCard: {
    marginTop: 16,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  errorStatusCard: {
    backgroundColor: palette.redSoft,
    borderColor: '#FECDD3',
  },
  successStatusCard: {
    backgroundColor: palette.greenSoft,
    borderColor: '#BBF7D0',
  },
  statusIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  statusText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  errorStatusText: {
    color: palette.red,
  },
  successStatusText: {
    color: palette.green,
  },
  formCard: {
    marginTop: 18,
    backgroundColor: palette.card,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionHeaderNoMargin: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionIconOrange: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionIconGreen: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 17,
    fontWeight: '900',
  },
  sectionSubtitle: {
    marginTop: 3,
    color: palette.muted,
    fontSize: 12,
  },
  fieldBlock: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  labelIcon: {
    width: 34,
    height: 34,
    borderRadius: 14,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  labelInfo: {
    flex: 1,
  },
  label: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  helperText: {
    marginTop: 3,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 17,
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
    color: palette.text,
    fontSize: 16,
  },
  phoneCodeText: {
    color: palette.text,
    fontSize: 15,
  },
  countryButton: {
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  textInput: {
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: palette.text,
  },
  textAreaInput: {
    minHeight: 130,
    borderRadius: 18,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: palette.text,
    lineHeight: 21,
  },
  textInputError: {
    borderColor: palette.red,
    backgroundColor: '#FFFBFB',
  },
  errorText: {
    marginTop: 8,
    color: palette.red,
    fontSize: 12,
    fontWeight: '700',
  },
  documentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadCard: {
    backgroundColor: palette.background,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 18,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  uploadInfo: {
    flex: 1,
  },
  uploadTitle: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '900',
  },
  uploadSubtitle: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
  },
  attachButton: {
    backgroundColor: palette.primary,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 15,
  },
  attachButtonText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '900',
  },
  removeButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.redSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  removeButtonText: {
    color: palette.red,
    fontSize: 12,
    fontWeight: '900',
    marginLeft: 6,
  },
  docPreviewCard: {
    marginTop: 14,
    height: 260,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.border,
  },
  docPreview: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  emptyDocumentCard: {
    marginTop: 14,
    backgroundColor: palette.background,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyDocumentIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyDocumentTitle: {
    color: palette.text,
    fontSize: 15,
    fontWeight: '900',
  },
  emptyDocumentText: {
    marginTop: 6,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  submitButton: {
    marginTop: 18,
    height: 58,
    borderRadius: 18,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: palette.primary,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
  },
  submitButtonBusy: {
    opacity: 0.88,
  },
  submitButtonText: {
    color: palette.white,
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 8,
  },
  submitButtonIcon: {
    marginLeft: 8,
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
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: palette.text,
  },
  loadingSubtitle: {
    marginTop: 6,
    fontSize: 12,
    color: palette.muted,
    textAlign: 'center',
    lineHeight: 18,
  },
});