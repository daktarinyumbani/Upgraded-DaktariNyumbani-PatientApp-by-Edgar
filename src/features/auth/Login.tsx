import React, {useEffect, useRef} from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ToastAndroid,
  StyleSheet,
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {useForm, Controller} from 'react-hook-form';
import {useIsFocused} from '@react-navigation/native';
import PhoneInput from 'react-native-phone-number-input';

import {userLogin} from './userSlice';
import {globalStyles} from '../../style/global';
import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import {colors} from '../../utils/colors';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {useAppDispatch, useAppSelector} from '../../app/store';

interface LoginForm {
  phone: string;
  password: string;
}

const LoginScreen = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const {loading, message, user} = useAppSelector(state => state.user);

  const isFocused = useIsFocused();
  const phoneInput = useRef<PhoneInput>(null);
  const {passwordVisibility, rightIcon, handlePasswordVisibility} =
    useTogglePasswordVisibility();

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<LoginForm>({
    defaultValues: {
      phone: '',
      password: '',
    },
  });

  useEffect(() => {
    if (message) {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  }, [message]);

  useEffect(() => {
    if (user?.token) {
      navigation.reset({
        index: 0,
        routes: [{name: 'Root'}],
      });
    }
  }, [user, navigation]);

  const onSubmit = async (data: LoginForm) => {
    if (loading) {
      return;
    }

    const phone = data.phone.trim().replace(/\D/g, '');

    if (!phone || !/^(255|254)\d{9}$/.test(phone)) {
      ToastAndroid.show('Invalid phone number format', ToastAndroid.SHORT);
      return;
    }

    try {
      await dispatch(
        userLogin({
          phone,
          password: data.password,
        }),
      ).unwrap();
    } catch (error: unknown) {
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
    <SafeAreaView style={styles.safeAreaView}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}>
        <Container>
          <View style={styles.contentWrapper}>
            <View style={styles.logoWrapper}>
              <Image
                source={require('../../../assets/images/logo.png')}
                style={globalStyles.verticalLogo}
              />
            </View>

            <Text style={[globalStyles.largeHeading, styles.heading]}>
              Login
            </Text>

            <BasicView style={styles.fieldBlock}>
              <Text style={globalStyles.inputFieldTitle}>Phone</Text>

              {isFocused && (
                <Controller
                  control={control}
                  name="phone"
                  rules={{required: true}}
                  render={({field: {onChange, value}}) => (
                    <PhoneInput
                      ref={phoneInput}
                      value={value}
                      defaultCode="TZ"
                      layout="first"
                      containerStyle={globalStyles.phoneInputContainer}
                      textContainerStyle={globalStyles.phoneInputTextContainer}
                      onChangeFormattedText={onChange}
                    />
                  )}
                />
              )}

              {errors.phone && (
                <Text style={globalStyles.errorMessage}>
                  Phone number is required
                </Text>
              )}
            </BasicView>

            <BasicView style={styles.fieldBlock}>
              <Text style={globalStyles.inputFieldTitle}>Password</Text>

              <View style={globalStyles.passwordInputContainer}>
                <Controller
                  control={control}
                  name="password"
                  rules={{required: true}}
                  render={({field: {onChange, value}}) => (
                    <TextInput
                      style={globalStyles.passwordInputField}
                      secureTextEntry={passwordVisibility}
                      onChangeText={onChange}
                      value={value}
                      placeholder="Password"
                    />
                  )}
                />

                <TouchableOpacity onPress={handlePasswordVisibility}>
                  <FontAwesome5
                    name={rightIcon}
                    size={20}
                    color={colors.grey}
                  />
                </TouchableOpacity>
              </View>

              {errors.password && (
                <Text style={globalStyles.errorMessage}>
                  Password is required
                </Text>
              )}
            </BasicView>

            <View style={styles.buttonWrapper}>
              <Button loading={loading} onPress={handleSubmit(onSubmit)}>
                <ButtonText>Login</ButtonText>
              </Button>
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate('ForgotPassword')}
              style={styles.linkTop}>
              <Text style={globalStyles.touchablePlainTextSecondary}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              style={styles.linkBottom}>
              <Text style={globalStyles.touchablePlainTextSecondary}>
                Don't have an account? Register
              </Text>
            </TouchableOpacity>
          </View>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  contentWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 20,
  },
  heading: {
    textAlign: 'center',
    marginBottom: 20,
  },
  fieldBlock: {
    marginBottom: 14,
  },
  buttonWrapper: {
    marginTop: 18,
    marginBottom: 18,
  },
  linkTop: {
    marginTop: 6,
    alignItems: 'center',
  },
  linkBottom: {
    marginTop: 18,
    alignItems: 'center',
  },
});