import React, {useEffect, useState} from 'react';
import {SafeAreaView, ScrollView, Text, TouchableOpacity} from 'react-native';

import {useForm, Controller} from 'react-hook-form';
import {useSelector} from 'react-redux';

import {globalStyles} from '../../style/global';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {TextInputField} from '../../components/TextInputField';
import {useAppDispatch, RootState} from '../../app/store';
import {userVerify} from './userSlice';

type VerifyFormValues = {
  code: string;
};

const VerifyScreen = ({route, navigation}: any) => {
  const dispatch = useAppDispatch();
  const {nextPage, phone} = route.params ?? {};

  const {user, loading, message} = useSelector(
    (state: RootState) => state.user,
  );

  const [screenMessage, setScreenMessage] = useState('');

  useEffect(() => {
    console.log('user data', user);
  }, [user]);

  useEffect(() => {
    if (message) {
      setScreenMessage(message);
    }
  }, [message]);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<VerifyFormValues>({
    defaultValues: {
      code: '',
    },
  });

  const onSubmit = async (data: VerifyFormValues) => {
    if (!data.code.trim()) {
      setScreenMessage('Verification code is required');
      return;
    }

    if (nextPage === 'PasswordReset') {
      navigation.navigate('PasswordReset', {
        verificationCode: data.code,
        phone: phone ?? user?.phone ?? '',
      });
      return;
    }

    if (!user?.id) {
      setScreenMessage('User not found. Please register or login again.');
      return;
    }

    try {
      await dispatch(
        userVerify({
          user_id: user.id,
          code: data.code,
        }),
      ).unwrap();
    } catch (error: unknown) {
      if (typeof error === 'string') {
        setScreenMessage(error);
      } else if (error instanceof Error) {
        setScreenMessage(error.message);
      } else {
        setScreenMessage('Verification failed.');
      }
    }
  };

  return (
    <SafeAreaView>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <Container>
          <BasicView style={globalStyles.marginTop60}>
            <Text style={globalStyles.mediumHeading}>Verify</Text>
          </BasicView>

          <BasicView>
            <Text style={globalStyles.errorMessage}>{screenMessage}</Text>
          </BasicView>

          <BasicView>
            <Text
              style={[globalStyles.inputFieldTitle, globalStyles.marginTop20]}>
              Code
            </Text>

            <Controller
              control={control}
              name="code"
              rules={{
                maxLength: 12,
                required: true,
              }}
              render={({field: {onChange, onBlur, value}}) => (
                <TextInputField
                  placeholder="Enter Verification Code"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />

            {errors.code && (
              <Text style={globalStyles.errorMessage}>
                Verification code is required
              </Text>
            )}
          </BasicView>

          <BasicView style={globalStyles.marginTop30}>
            <Button loading={loading} onPress={handleSubmit(onSubmit)}>
              <ButtonText>Verify</ButtonText>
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

export default VerifyScreen;