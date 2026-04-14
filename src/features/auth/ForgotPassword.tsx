import React, {useEffect, useRef, useState} from 'react';
import {SafeAreaView, ScrollView, Text, TouchableOpacity} from 'react-native';

import PhoneInput from 'react-native-phone-number-input';
import {useForm, Controller} from 'react-hook-form';
import {useSelector} from 'react-redux';
import type {RootState} from '../../app/store';
import {useAppDispatch} from '../../app/store';

import {forgotPassword} from './userSlice';
import {globalStyles} from '../../style/global';

import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import {ButtonText} from '../../components/ButtonText';
import Button from '../../components/Button';

interface ForgotPasswordFormData {
  phone: string;
}

interface ForgotPasswordResponse {
  status?: boolean;
  message?: string;
}

const ForgotPasswordScreen = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const {user, loading, message} = useSelector(
    (state: RootState) => state.user,
  );

  const phoneInput = useRef<PhoneInput>(null);
  const [localMessage, setLocalMessage] = useState('');

  useEffect(() => {
    console.log(user);
  }, [user]);

  useEffect(() => {
    if (message) {
      setLocalMessage(message);
    }
  }, [message]);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<ForgotPasswordFormData>({
    defaultValues: {
      phone: '',
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    dispatch(forgotPassword(data))
      .unwrap()
      .then((result: ForgotPasswordResponse) => {
        if (result.status) {
          navigation.navigate('Verify', {nextPage: 'PasswordReset'});
        }
      })
      .catch((error: unknown) => {
        console.log(error);
      });
  };

  return (
    <SafeAreaView>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <Container>
          <BasicView style={globalStyles.marginTop60}>
            <Text style={globalStyles.mediumHeading}>
              Forgot{'\n'}Password?
            </Text>
          </BasicView>

          <BasicView>
            <Text style={globalStyles.errorMessage}>{localMessage}</Text>
          </BasicView>

          <BasicView style={globalStyles.marginTop30}>
            <Text
              style={[globalStyles.inputFieldTitle, globalStyles.marginTop10]}>
              Phone
            </Text>

            <Controller
              control={control}
              rules={{required: true}}
              name="phone"
              render={({field: {onChange, value}}) => (
                <PhoneInput
                  ref={phoneInput}
                  placeholder="700 111 222"
                  defaultValue={value}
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
            />

            {errors.phone && (
              <Text style={globalStyles.errorMessage}>
                Phone number is required.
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
              onPress={() => {
                navigation.navigate('Login');
              }}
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

export default ForgotPasswordScreen;