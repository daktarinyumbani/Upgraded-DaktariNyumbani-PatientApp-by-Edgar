import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import styled from 'styled-components/native';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../../app/store';
import type {RootState} from '../../app/store';

import {BasicView} from '../../components/BasicView';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {RowView} from '../../components/Views';
import {colors} from '../../utils/colors';
import {currencyFormatter} from '../../utils/utilts';

import {
  getAmbulance,
  postAmbulanceRequest,
  AmbulanceRequestDTO,
} from './ambulanceSlice';

const AltPillView = styled.View`
  padding-horizontal: 16px;
  padding-vertical: 5px;
  background-color: ${colors.secondaryOrange};
  border-radius: 14px;
  align-self: baseline;
  elevation: 4;
`;

function ViewAmbulance({route}: any) {
  const {id} = route.params;
  const dispatch = useAppDispatch();

  const {ambulance, loading, error} = useSelector(
    (state: RootState) => state.ambulance,
  );

  const [message, setMessage] = useState('');

  useEffect(() => {
    console.log('🚑 Fetching ambulance with ID:', id);

    dispatch(getAmbulance({id}))
      .unwrap()
      .then(res => {
        console.log('🚑 Ambulance loaded:', res);
      })
      .catch(err => {
        console.error('🚑 getAmbulance error:', err);
      });
  }, [dispatch, id]);

  const setDisappearMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const makeRequest = () => {
    if (!ambulance?.id) {
      setDisappearMessage('Ambulance data not loaded yet.');
      return;
    }

    const data: AmbulanceRequestDTO = {
      ambulance_id: ambulance.id,
    };

    console.log('🚑 Sending ambulance request:', data);

    dispatch(postAmbulanceRequest(data))
      .unwrap()
      .then(result => {
        console.log('🚑 Request response:', result);

        if (result?.status) {
          setDisappearMessage('Ambulance request sent successfully!');
        } else {
          setDisappearMessage('Unable to process request. Try again later.');
        }
      })
      .catch(err => {
        console.error('🚑 postAmbulanceRequest error:', err);
        setDisappearMessage('Error making request.');
      });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          {loading && (
            <BasicView style={styles.loadingContainer}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {error && (
            <BasicView style={styles.errorContainer}>
              <TextView fontSize={14} color={colors.dangerRed} type="regular">
                {error}
              </TextView>
            </BasicView>
          )}

          {ambulance && (
            <BasicView>
              <RowView>
                <View style={styles.detailsColumn}>
                  <TextView
                    fontSize={26}
                    color={colors.darkGrey}
                    type="tabHeading">
                    {ambulance.company_name}
                  </TextView>

                  <View style={styles.typeContainer}>
                    <TextView
                      fontSize={14}
                      color={colors.secondaryOrange}
                      type="semiBold"
                      textTransform="capitalize">
                      <FontAwesome5
                        name={
                          ambulance.type === 'air' ? 'helicopter' : 'ambulance'
                        }
                        iconStyle="solid"
                        color={colors.darkGrey}
                        size={13}
                      />{' '}
                      {ambulance.type}
                    </TextView>
                  </View>

                  <View style={styles.metaContainer}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light">
                      <FontAwesome5
                        name="circle"
                        iconStyle="solid"
                        color={
                          ambulance.available
                            ? colors.successGreen
                            : colors.warningYellow
                        }
                        size={11}
                      />{' '}
                      {ambulance.available ? 'Available' : 'Not Available'}
                    </TextView>

                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light">
                      <FontAwesome5
                        name="map-marker-alt"
                        iconStyle="solid"
                        color={colors.justGrey}
                        size={11}
                      />{' '}
                      {ambulance.address}
                    </TextView>
                  </View>

                  <AltPillView>
                    <TextView fontSize={12} color={colors.white} type="regular">
                      {currencyFormatter.format(ambulance.cost)}
                    </TextView>
                  </AltPillView>
                </View>

                <View style={styles.ratingColumn}>
                  <TextView fontSize={14} color={colors.justGrey} type="light">
                    Rating{' '}
                    <FontAwesome5
                      name="star"
                      iconStyle="solid"
                      color={colors.gold}
                      size={15}
                    />
                  </TextView>

                  <TextView
                    fontSize={40}
                    color={colors.darkGrey}
                    type="regular">
                    {ambulance.rating || 4.5}
                  </TextView>
                </View>
              </RowView>

              <BasicView style={styles.buttonContainer}>
                <Button
                  loading={loading}
                  onPress={ambulance.available ? makeRequest : () => {}}
                  backgroundColor={
                    ambulance.available ? colors.darkGrey : colors.justGrey
                  }
                  height={55}>
                  <ButtonText>Request Ambulance</ButtonText>
                </Button>

                {message ? (
                  <BasicView style={styles.messageContainer}>
                    <TextView fontSize={12} color={colors.successGreen}>
                      {message}
                    </TextView>
                  </BasicView>
                ) : null}
              </BasicView>
            </BasicView>
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ViewAmbulance;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    marginTop: 30,
  },
  errorContainer: {
    marginTop: 30,
  },
  detailsColumn: {
    flex: 0.75,
  },
  typeContainer: {
    marginTop: 10,
  },
  metaContainer: {
    marginVertical: 15,
  },
  ratingColumn: {
    flex: 0.25,
    alignItems: 'center',
  },
  buttonContainer: {
    marginTop: 20,
  },
  messageContainer: {
    marginTop: 10,
  },
});