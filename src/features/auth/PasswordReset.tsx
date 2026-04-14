import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ToastAndroid,
} from 'react-native';

import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {useForm, Controller} from 'react-hook-form';
import {useSelector} from 'react-redux';

import {useAppDispatch, RootState} from '../../app/store';
import {globalStyles} from '../../style/global';
import {useTogglePasswordVisibility} from '../../hooks/useTogglePasswordVisibility';
import {colors} from '../../utils/colors';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {resetPassword} from './userSlice';

type FormData = {
  password: string;
};

const PasswordResetScreen = ({route, navigation}: any) => {
  const dispatch = useAppDispatch();

  const {verificationCode, phone} = route.params ?? {};

  const {loading, message} = useSelector((state: RootState) => state.user);

  const {passwordVisibility, rightIcon, handlePasswordVisibility} =
    useTogglePasswordVisibility();

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<FormData>({
    defaultValues: {
      password: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    if (!phone) {
      ToastAndroid.show(
        'Phone number is missing. Please restart password reset.',
        ToastAndroid.SHORT,
      );
      return;
    }

    if (!verificationCode) {
      ToastAndroid.show(
        'Verification code is missing.',
        ToastAndroid.SHORT,
      );
      return;
    }

    try {
      const result = await dispatch(
        resetPassword({
          phone,
          code: verificationCode,
          password: data.password,
        }),
      ).unwrap();

      if (result.status) {
        ToastAndroid.show(
          result.message || 'Password reset successful',
          ToastAndroid.SHORT,
        );
        navigation.navigate('Login');
      }
    } catch (error: any) {
      ToastAndroid.show(
        error || 'Password reset failed',
        ToastAndroid.SHORT,
      );
    }
  };

  return (
    <SafeAreaView>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <Container>
          <BasicView style={globalStyles.marginTop60}>
            <Text style={globalStyles.mediumHeading}>Reset{'\n'}Password</Text>
          </BasicView>

          <BasicView>
            <Text style={globalStyles.errorMessage}>{message ?? ''}</Text>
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
                rules={{
                  required: true,
                  maxLength: 12,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInput
                    style={globalStyles.passwordInputField}
                    secureTextEntry={passwordVisibility}
                    placeholder="Enter Password"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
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

          <BasicView style={globalStyles.marginTop30}>
            <Button loading={loading} onPress={handleSubmit(onSubmit)}>
              <ButtonText>Request Password Reset</ButtonText>
            </Button>
          </BasicView>

          <BasicView>
            <TouchableOpacity
              onPress={() => navigation.navigate('Login')}
              style={[globalStyles.marginTop20, globalStyles.centerView]}>
              <Text style={globalStyles.touchablePlainTextSecondary}>
                Already have an account? Login
              </Text>
            </TouchableOpacity>
          </BasicView>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PasswordResetScreen;