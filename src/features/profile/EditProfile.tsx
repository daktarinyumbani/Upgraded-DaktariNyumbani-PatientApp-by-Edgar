import React, {useEffect, useRef, useState} from 'react';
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
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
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

import {RootState, useAppDispatch} from '../../app/store';
import {globalStyles} from '../../style/global';
import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import {colors} from '../../utils/colors';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import {TextInputField} from '../../components/TextInputField';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {TextAreaInputField} from '../../components/TextAreaInputField';
import {userRegister} from '../auth/userSlice';

type EditProfileBusiness = {
  id?: number | string;
  name?: string;
  phone?: string;
  bio?: string;
  doc_url?: string;
  [key: string]: any;
};

type EditProfileUser = {
  id?: number | string;
  phone?: string;
  first_name?: string;
  last_name?: string;
  account?: string;
  business?: EditProfileBusiness | null;
  [key: string]: any;
};

type EditProfileUserState = {
  user: EditProfileUser | null;
  loading: boolean;
  status?: string;
  [key: string]: any;
};

const EditProfile = () => {
  const dispatch = useAppDispatch();

  const userState = useSelector(
    (state: RootState) => state.user as EditProfileUserState,
  );

  const {loading} = userState;
  const status = userState.status ?? '';
  const user = userState.user;

  const {rightIcon} = useTogglePasswordVisibility();
  const phoneInput = useRef<PhoneInput>(null);

  const [message, setMessage] = useState('');
  const [fileDoc, setFileDoc] = useState<DocumentPickerResponse[] | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [bio, setBio] = useState('');
  const [accountType] = useState<string>(user?.account ?? '');

  const business = user?.business ?? null;
  const docUrl = business?.doc_url ?? '';

  const removeAttachment = () => {
    setFileDoc(null);
  };

  const selectFileDoc = async () => {
  try {
    const res = await pick({
      type: ['image/*', 'application/pdf'],
      allowMultiSelection: false,
    });

    setFileDoc(res);
  } catch (error) {
    if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
      setFileDoc(null);
      return;
    }

    Alert.alert('Unknown Error', JSON.stringify(error));
    console.log(error);
  }
};

  const getPathForFirebaseStorage = async (uri: string) => {
    if (Platform.OS === 'ios') {
      return uri;
    }

    const stat = await RNFetchBlob.fs.stat(uri);
    return stat.path;
  };

  const makeid = (length: number) => {
    let result = '';
    const characters =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    let counter = 0;

    while (counter < length) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
      counter += 1;
    }

    return result;
  };

  useEffect(() => {
    if (status !== '') {
      setMessage(status);
    }
  }, [status]);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {
      phone: '',
      password: '',
      first_name: '',
      last_name: '',
      business_name: '',
      business_phone: '',
      bio: '',
    },
  });

  const onSubmit = async (data: any) => {
    data.account = accountType;

    if (fileDoc && fileDoc.length > 0) {
      const fileExtension = fileDoc[0].type?.split('/').pop() ?? 'jpg';
      const uuid = makeid(10);
      const fileName = `${uuid}.${fileExtension}`;
      const storageRef = firebase.storage().ref(`businesses/docs/${fileName}`);

      const fileUri = await getPathForFirebaseStorage(fileDoc[0].uri);

      try {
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

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          setUploadingDoc(true);

          storageRef.putFile(fileUri).on(
            firebase.storage.TaskEvent.STATE_CHANGED,
            snapshot => {
              console.log('snapshot: ' + snapshot.state);
            },
            error => {
              console.log(error);
              setUploadingDoc(false);
            },
            async () => {
              const downloadUrl = await storageRef.getDownloadURL();
              data.doc_url = downloadUrl;
              setUploadingDoc(false);

              dispatch(userRegister(data))
                .unwrap()
                .then(result => {
                  console.log(result);
                })
                .catch(rejectedValueOrSerializedError => {
                  console.log('error');
                  console.log(rejectedValueOrSerializedError);
                });
            },
          );
        }
      } catch (error) {
        console.warn(error);
      }

      return;
    }

    dispatch(userRegister(data))
      .unwrap()
      .then(result => {
        console.log(result);
      })
      .catch(rejectedValueOrSerializedError => {
        console.log('error');
        console.log(rejectedValueOrSerializedError);
      });
  };

  return (
    <SafeAreaView>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <Container>
          <View style={styles.headerWrapper}>
            <Text style={globalStyles.mediumHeading}>Edit Profile</Text>
          </View>

          <View>
            <BasicView style={globalStyles.centerView}>
              <Text style={globalStyles.errorMessage}>{message}</Text>
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop10,
                ]}>
                Phone
              </Text>

              <Controller
                control={control}
                rules={{required: true}}
                render={({field: {onChange, value}}) => (
                  <PhoneInput
                    ref={phoneInput}
                    defaultValue={value || user?.phone?.slice(4) || ''}
                    defaultCode="TZ"
                    countryPickerProps={{
                      countryCodes: ['TZ'],
                    }}
                    layout="first"
                    onChangeFormattedText={text => {
                      onChange(text);
                    }}
                    withDarkTheme
                    withShadow
                    autoFocus
                    containerStyle={globalStyles.phoneInputContainer}
                    textContainerStyle={globalStyles.phoneInputTextContainer}
                    textInputStyle={globalStyles.phoneInputField}
                    textInputProps={{
                      maxLength: 9,
                    }}
                  />
                )}
                name="phone"
              />

              {errors.phone && (
                <Text style={globalStyles.errorMessage}>
                  Phone number is required.
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                First Name
              </Text>

              <Controller
                control={control}
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter First Name"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value || user?.first_name || ''}
                  />
                )}
                name="first_name"
              />

              {errors.first_name && (
                <Text style={globalStyles.errorMessage}>
                  First name is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Last Name
              </Text>

              <Controller
                control={control}
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter Last Name"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value || user?.last_name || ''}
                  />
                )}
                name="last_name"
              />

              {errors.last_name && (
                <Text style={globalStyles.errorMessage}>
                  Last name is required
                </Text>
              )}
            </BasicView>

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
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter Business name"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value || business?.name || ''}
                  />
                )}
                name="business_name"
              />

              {errors.business_name && (
                <Text style={globalStyles.errorMessage}>
                  Business name is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop10,
                ]}>
                Business Phone
              </Text>

              <Controller
                control={control}
                rules={{required: true}}
                render={({field: {onChange, value}}) => (
                  <PhoneInput
                    ref={phoneInput}
                    defaultValue={value || business?.phone?.slice(4) || ''}
                    defaultCode="TZ"
                    countryPickerProps={{
                      countryCodes: ['TZ'],
                    }}
                    layout="first"
                    onChangeFormattedText={text => {
                      onChange(text);
                    }}
                    withDarkTheme
                    withShadow
                    autoFocus
                    containerStyle={globalStyles.phoneInputContainer}
                    textContainerStyle={globalStyles.phoneInputTextContainer}
                    textInputStyle={globalStyles.phoneInputField}
                    textInputProps={{
                      maxLength: 9,
                    }}
                  />
                )}
                name="business_phone"
              />
            </BasicView>

            <BasicView>
              <View style={styles.bioWrapper}>
                <TextAreaInputField
                  placeholder="Enter Biography here"
                  onChangeText={setBio}
                  value={bio || business?.bio || ''}
                />
              </View>
            </BasicView>

            <BasicView>
              <View style={globalStyles.uploadView}>
                <Text style={styles.attachmentLabel}>
                  {!docUrl ? 'Attach Authorization permit' : 'File Attach'}
                </Text>

                <View style={globalStyles.attachmentDiv}>
                  <TouchableOpacity
                    style={globalStyles.uploadBtn}
                    onPress={selectFileDoc}>
                    {docUrl ? (
                      <FontAwesome5
                        name={rightIcon}
                        size={20}
                        color={colors.successGreen}
                      />
                    ) : (
                      <View />
                    )}

                    <Text style={styles.attachButtonText}>
                      {docUrl ? 'Attach' : 'Attached'}
                    </Text>
                  </TouchableOpacity>

                  {docUrl ? (
                    <TouchableOpacity
                      style={styles.changeButton}
                      onPress={removeAttachment}>
                      <Text style={globalStyles.textChange}>Change</Text>
                    </TouchableOpacity>
                  ) : (
                    <View />
                  )}
                </View>

                {!docUrl ? (
                  <View>
                    <Text style={styles.emptyDocText} />
                  </View>
                ) : (
                  <View />
                )}
              </View>

              {docUrl ? (
                <View style={globalStyles.displayDoc}>
                  {docUrl === 'application/pdf' ? (
                    <Pdf
                      source={{uri: docUrl}}
                      style={globalStyles.pdf}
                      maxScale={3}
                    />
                  ) : (
                    <Image source={{uri: docUrl}} style={globalStyles.pdf} />
                  )}
                </View>
              ) : (
                <View />
              )}
            </BasicView>

            <BasicView>
              <Button
                loading={uploadingDoc || loading}
                onPress={handleSubmit(onSubmit)}>
                <ButtonText>Update</ButtonText>
              </Button>
            </BasicView>
          </View>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headerWrapper: {
    marginTop: 15,
  },
  bioWrapper: {
    marginTop: 20,
  },
  attachmentLabel: {
    fontSize: 12,
  },
  attachButtonText: {
    color: colors.white,
    fontSize: 12,
  },
  changeButton: {
    alignSelf: 'center',
    marginLeft: 30,
  },
  emptyDocText: {
    color: '#f25d52',
  },
});

export default EditProfile;