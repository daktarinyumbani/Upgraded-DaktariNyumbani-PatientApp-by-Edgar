import React, {useEffect, useRef, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ToastAndroid,
  PermissionsAndroid,
  Platform,
  StyleSheet
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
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
import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import {TextInputField} from '../../components/TextInputField';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {useAppDispatch, RootState} from '../../app/store';
import {userRegister} from './userSlice';

interface RegisterFormValues {
  phone: string;
  first_name: string;
  last_name: string;
  password: string;
  business_name: string;
}

const RegisterScreen = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const {loading} = useSelector((state: RootState) => state.user);

  const {passwordVisibility, rightIcon, handlePasswordVisibility} =
    useTogglePasswordVisibility();

  const phoneInput = useRef<PhoneInput>(null);

  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const [accountType, setAccountType] = useState<string | null>(null);
  const [showUploadView, setShowUploadView] = useState(false);
  const [fileDoc, setFileDoc] = useState<DocumentPickerResponse[] | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const items = [
    {label: 'Patient/User', value: 'patient'},
    {label: 'Wholesaler', value: 'wholesaler'},
    {label: 'Retailer', value: 'retailer'},
    {label: 'Dialysis', value: 'dialysis'},
    {label: 'Insurance agency', value: 'insurance'},
  ];

  useEffect(() => {
    if (message) {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  }, [message]);

  const showTempMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 5000);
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
    setAccountType(value);
    setShowUploadView(value !== null && value !== 'patient');

    if (value === 'patient') {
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
    try {
      const result = await pick({
        type: [types.images, types.pdf],
        allowMultiSelection: false,
      });

      setFileDoc(result);
    } catch (error: unknown) {
  if (error instanceof Error) {
    showTempMessage(error.message);
  } else if (typeof error === 'string') {
    showTempMessage(error);
  } else {
    showTempMessage('Unexpected error occurred.');
  }
}
  };

  const {
    control,
    handleSubmit,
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

  const onSubmit = async (data: RegisterFormValues) => {
    if (!accountType) {
      showTempMessage('Please select an account type.');
      return;
    }

    const phone = normalizePhone(data.phone);

    if (!/^(255|254)\d{9}$/.test(phone)) {
      showTempMessage('Invalid phone number format.');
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

      if (fileDoc?.length) {
        try {
          const hasPermission = await requestStoragePermission();

          if (!hasPermission) {
            showTempMessage('Storage permissions are required.');
            return;
          }

          setUploadingDoc(true);

          const selectedFile = fileDoc[0];
          const fileExt = selectedFile.type?.split('/').pop() || 'pdf';
          const fileName = `${makeId(10)}.${fileExt}`;
          const fileUri = await getPathForFirebaseStorage(selectedFile.uri);

          const storageRef = storage().ref(`businesses/docs/${fileName}`);

          await storageRef.putFile(fileUri);
          payload.doc_url = await storageRef.getDownloadURL();
        } catch (error: any) {
          showTempMessage(error?.message || 'Document upload failed.');
          return;
        } finally {
          setUploadingDoc(false);
        }
      }
    }

    try {
      const result = await dispatch(userRegister(payload)).unwrap();

      if (result?.token) {
        ToastAndroid.show('Registered successfully!', ToastAndroid.SHORT);
        navigation.reset({
          index: 0,
          routes: [{name: 'Login'}],
        });
        return;
      }

      showTempMessage('Registration failed.');
    } catch (error: any) {
      if (typeof error === 'string') {
        showTempMessage(error);
        return;
      }

      if (error?.message?.includes('422') && error?.errors) {
        const messages = Object.values(error.errors).flat().join('\n');
        showTempMessage(messages || 'Validation failed.');
        return;
      }

      if (
        error?.includes?.('already been taken') ||
        error?.message?.includes('already been taken')
      ) {
        showTempMessage('This phone number is already registered.');
        return;
      }

      showTempMessage(error?.message || 'Unexpected error occurred.');
    }
  };

  return (
    <SafeAreaView style={styles.safeAreaView}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <Container>
          <View style={globalStyles.centerView}>
            <Image
              source={require('../../../assets/images/logo.png')}
              style={globalStyles.verticalLogo}
            />
          </View>

          <Text style={globalStyles.largeHeading}>Register</Text>

          {message ? (
            <BasicView style={globalStyles.centerView}>
              <Text style={globalStyles.errorMessage}>{message}</Text>
            </BasicView>
          ) : null}

          <BasicView>
            <Text
              style={[globalStyles.inputFieldTitle, globalStyles.marginTop10]}>
              Phone
            </Text>

            <Controller
              control={control}
              name="phone"
              rules={{required: true}}
              render={({field: {onChange, value}}) => (
                <PhoneInput
                  ref={phoneInput}
                  placeholder="700 111 222"
                  defaultValue={value}
                  defaultCode="TZ"
                  layout="first"
                  onChangeFormattedText={onChange}
                  countryPickerProps={{
                    countryCodes: ['TZ', 'KE', 'UG', 'RW', 'BI'],
                  }}
                  containerStyle={globalStyles.phoneInputContainer}
                  textContainerStyle={globalStyles.phoneInputTextContainer}
                  textInputStyle={globalStyles.phoneInputField}
                  textInputProps={{maxLength: 9}}
                  withDarkTheme
                  withShadow
                  autoFocus
                />
              )}
            />

            {errors.phone && (
              <Text style={globalStyles.errorMessage}>
                Phone number is required.
              </Text>
            )}
          </BasicView>

          <BasicView>
            <Text
              style={[globalStyles.inputFieldTitle, globalStyles.marginTop20]}>
              First Name
            </Text>

            <Controller
              control={control}
              name="first_name"
              rules={{required: true, maxLength: 50}}
              render={({field: {onChange, value}}) => (
                <TextInputField
                  placeholder="Enter First Name"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />

            {errors.first_name && (
              <Text style={globalStyles.errorMessage}>
                First name is required.
              </Text>
            )}
          </BasicView>

          <BasicView>
            <Text
              style={[globalStyles.inputFieldTitle, globalStyles.marginTop20]}>
              Last Name
            </Text>

            <Controller
              control={control}
              name="last_name"
              rules={{required: true, maxLength: 50}}
              render={({field: {onChange, value}}) => (
                <TextInputField
                  placeholder="Enter Last Name"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />

            {errors.last_name && (
              <Text style={globalStyles.errorMessage}>
                Last name is required.
              </Text>
            )}
          </BasicView>

          <BasicView>
            <Text
              style={[globalStyles.inputFieldTitle, globalStyles.marginTop20]}>
              Password
            </Text>

            <View style={globalStyles.passwordInputContainer}>
              <Controller
                control={control}
                name="password"
                rules={{required: true, minLength: 8}}
                render={({field: {onChange, value}}) => (
                  <TextInput
                    style={globalStyles.passwordInputField}
                    secureTextEntry={passwordVisibility}
                    placeholder="Enter Password"
                    value={value}
                    onChangeText={onChange}
                  />
                )}
              />

              <TouchableOpacity onPress={handlePasswordVisibility}>
                <FontAwesome5 name={rightIcon} size={20} color={colors.grey} />
              </TouchableOpacity>
            </View>

            {errors.password && (
              <Text style={globalStyles.errorMessage}>
                Password is required.
              </Text>
            )}
          </BasicView>

          <BasicView>
            <View style={{width: '100%', zIndex: 1000}}>
              <DropDownPicker
                open={open}
                value={accountType}
                items={items}
                setOpen={setOpen}
                setValue={setAccountType}
                setItems={() => {}}
                placeholder="Select Account"
                placeholderStyle={{color: '#999', fontSize: 14}}
                textStyle={{fontSize: 14}}
                labelStyle={{fontSize: 14}}
                onChangeValue={onAccountChange}
              />
            </View>
          </BasicView>

          {showUploadView && (
            <View>
              <BasicView>
                <Text
                  style={[
                    globalStyles.inputFieldTitle,
                    globalStyles.marginTop20,
                  ]}>
                  Business Name
                </Text>

                <Controller
                  control={control}
                  name="business_name"
                  rules={{required: true, maxLength: 100}}
                  render={({field: {onChange, value}}) => (
                    <TextInputField
                      placeholder="Enter Business Name"
                      value={value}
                      onChangeText={onChange}
                    />
                  )}
                />

                {errors.business_name && (
                  <Text style={globalStyles.errorMessage}>
                    Business name is required.
                  </Text>
                )}
              </BasicView>

              <BasicView>
                <View style={globalStyles.uploadView}>
                  <Text style={{fontSize: 12}}>
                    {fileDoc ? 'File attached' : 'Attach authorization permit'}
                  </Text>

                  <View style={globalStyles.attachmentDiv}>
                    <TouchableOpacity
                      style={globalStyles.uploadBtn}
                      onPress={selectFileDoc}
                      disabled={!!fileDoc}>
                      <Text style={{color: colors.white, fontSize: 12}}>
                        {fileDoc ? 'Attached' : 'Attach'}
                      </Text>
                    </TouchableOpacity>

                    {fileDoc && (
                      <TouchableOpacity
                        style={{alignSelf: 'center', marginLeft: 30}}
                        onPress={removeAttachment}>
                        <Text style={globalStyles.textChange}>Change</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {fileDoc && (
                  <View style={globalStyles.displayDoc}>
                    {fileDoc[0].type === 'application/pdf' ? (
                      <Pdf
                        source={{uri: fileDoc[0].uri}}
                        style={globalStyles.pdf}
                        maxScale={3}
                      />
                    ) : (
                      <Image
                        source={{uri: fileDoc[0].uri}}
                        style={globalStyles.pdf}
                      />
                    )}
                  </View>
                )}
              </BasicView>
            </View>
          )}

          <BasicView>
            <Button
              loading={uploadingDoc || loading}
              onPress={handleSubmit(onSubmit)}>
              <ButtonText>Register</ButtonText>
            </Button>
          </BasicView>

          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            style={[globalStyles.marginTop20, globalStyles.centerView]}>
            <Text style={globalStyles.touchablePlainTextSecondary}>
              Already have an account? Login
            </Text>
          </TouchableOpacity>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RegisterScreen;

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
  },
});