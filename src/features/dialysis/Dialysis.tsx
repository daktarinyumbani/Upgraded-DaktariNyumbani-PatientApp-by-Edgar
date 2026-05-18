import React, {useCallback, useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Dimensions,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import Carousel from 'react-native-snap-carousel';
import styled from 'styled-components/native';
import {useSelector} from 'react-redux';

import {useAppDispatch, RootState} from '../../app/store';
import {BasicView} from '../../components/BasicView';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import {RowView} from '../../components/Views';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import Card from '../../components/Card';
import RatingStars from '../../components/RatinsStars';
import {currencyFormatter} from '../../utils/utilts';
import {
  type AmbulanceReview,
  type AmbulanceRequestDTO,
  getAmbulance,
  postAmbulanceRequest,
} from './dialysisSlice';

const ProfileHeaderContainer = styled.View`
  height: 180px;
`;

const ProfileHeader = styled.View`
  background-color: ${colors.alsoLightGrey};
  height: 100px;
`;

const ProfileAvatarContainer = styled.View`
  align-items: center;
  position: absolute;
  left: 0;
  right: 0;
  top: 40px;
`;

const AltPillView = styled.View`
  padding-horizontal: 16px;
  padding-vertical: 5px;
  background-color: ${colors.secondaryOrange};
  border-radius: 14px;
  align-self: baseline;
  elevation: 4;
`;

const Border = styled.View`
  border-bottom-width: 1px;
  border-bottom-color: ${colors.alsoLightGrey};
`;

const width = Dimensions.get('window').width;

type DialysisAmbulance = {
  id: string | number;
  company_name?: string;
  type?: string;
  available?: boolean;
  address?: string;
  cost?: number;
  bio?: string;
  rating?: number | string;
  reviews?: AmbulanceReview[];
};

type RatingCardItemProps = {
  item: AmbulanceReview;
};

const RatingCardItem = ({item}: RatingCardItemProps) => {
  return (
    <Card
      width={width - 48}
      height={160}
      borderRadius={6}
      elevation={5}
      paddingVertical={0}
      paddingHorizontal={0}
      justifyContent="flex-start"
      alignItems="flex-start"
      onPress={() => {}}>
      <View style={styles.ratingCardContent}>
        <View style={styles.ratingStarsContainer}>
          <RatingStars rating={item.rating} />
        </View>

        <TextView color={colors.darkGrey} type="light" fontSize={20}>
          {item.comment}
        </TextView>
      </View>
    </Card>
  );
};

function Dialysis({navigation, route}: any) {
  const {id} = route.params;
  const dispatch = useAppDispatch();

  const ambulanceState = useSelector((state: RootState) => state.ambulance);
  const loading = ambulanceState.loading;
  const ambulance = ambulanceState.ambulance as DialysisAmbulance | null | undefined;

  const [message, setMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const reviews: AmbulanceReview[] = ambulance?.reviews ?? [];

  const loadAmbulance = useCallback(async () => {
    await dispatch(getAmbulance({id}));
  }, [dispatch, id]);

  useEffect(() => {
    loadAmbulance();
  }, [loadAmbulance]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadAmbulance();
    } finally {
      setRefreshing(false);
    }
  }, [loadAmbulance]);

  const setDisappearMessage = (value: string) => {
    setMessage(value);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const makeRequest = () => {
    if (!ambulance?.id) {
      setDisappearMessage('Unable to process request. Please try again later.');
      return;
    }

    const data: AmbulanceRequestDTO = {
      ambulance_id: ambulance.id,
    };

    dispatch(postAmbulanceRequest(data))
      .unwrap()
      .then(result => {
        if (result.status) {
          navigation.navigate('AmbulanceRequestsStack', {
            screen: 'DialysisRequest',
            params: {id: result.data.request.id},
          });
        } else {
          setDisappearMessage(
            'Unable to process request. Please try again later.',
          );
        }
      })
      .catch(error => {
        console.log('error');
        console.log(error);
      });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <PageContainer>
          {loading && !refreshing && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {ambulance && !loading && (
            <>
              <ProfileHeaderContainer>
                <ProfileHeader>
                  <ProfileAvatarContainer>
                    <Avatar name={ambulance.company_name ?? 'Dialysis'} dimensions={120} />
                  </ProfileAvatarContainer>
                </ProfileHeader>
              </ProfileHeaderContainer>

              <BasicView>
                <RowView>
                  <View style={styles.mainInfoContainer}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      {ambulance.company_name ?? 'Dialysis'}
                    </TextView>

                    <View style={styles.typeContainer}>
                      <TextView
                        fontSize={14}
                        color={colors.secondaryOrange}
                        type="semiBold"
                        textTransform="capitalize">
                        <FontAwesome5
                          name={
                            ambulance.type === 'air'
                              ? 'helicopter'
                              : 'ambulance'
                          }
                          color={colors.darkGrey}
                          size={13}
                          iconStyle="solid"
                        />{' '}
                        {ambulance.type ?? 'dialysis'}
                      </TextView>
                    </View>

                    <View style={styles.statusBlock}>
                      <TextView
                        fontSize={14}
                        color={colors.justGrey}
                        type="light">
                        <FontAwesome5
                          name="circle"
                          color={
                            ambulance.available
                              ? colors.successGreen
                              : colors.warningYellow
                          }
                          size={11}
                          iconStyle="solid"
                        />{' '}
                        {ambulance.available ? 'Available' : 'Not Available'}
                      </TextView>

                      <TextView
                        fontSize={14}
                        color={colors.justGrey}
                        type="light">
                        <FontAwesome5
                          name="map-marker-alt"
                          color={colors.justGrey}
                          size={11}
                          iconStyle="solid"
                        />{' '}
                        {ambulance.address ?? 'Address not available'}
                      </TextView>
                    </View>

                    <AltPillView>
                      <TextView
                        fontSize={12}
                        color={colors.white}
                        type="regular">
                        {currencyFormatter.format(Number(ambulance.cost ?? 0))}
                      </TextView>
                    </AltPillView>
                  </View>

                  <View style={styles.ratingSummaryContainer}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light">
                      Rating{' '}
                      <FontAwesome5
                        name="star"
                        color={colors.gold}
                        size={15}
                        iconStyle="solid"
                      />
                    </TextView>

                    <TextView
                      fontSize={40}
                      color={colors.darkGrey}
                      type="regular">
                      {ambulance.rating ?? 4.5}
                    </TextView>
                  </View>
                </RowView>
              </BasicView>

              <BasicView>
                <Button
                  loading={loading}
                  onPress={makeRequest}
                  backgroundColor={colors.darkGrey}
                  height={55}
                  elevation={4}>
                  <ButtonText>Request Dialysis</ButtonText>
                </Button>

                <BasicView style={globalStyles.centerView}>
                  <TextView fontSize={12} color={colors.dangerRed}>
                    {message}
                  </TextView>
                </BasicView>
              </BasicView>

              <Border />

              <BasicView style={styles.sectionContainer}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  About
                </TextView>

                <TextView fontSize={12} color={colors.darkGrey} type="regular">
                  {ambulance.bio ?? 'No description available.'}
                </TextView>
              </BasicView>

              {reviews.length > 0 && (
                <>
                  <Border />

                  <BasicView style={styles.sectionContainer}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Ratings
                    </TextView>

                    <View>
                      <Carousel
                        data={reviews}
                        renderItem={({item}: {item: AmbulanceReview}) => (
                          <RatingCardItem item={item} />
                        )}
                        sliderWidth={width}
                        itemWidth={width - 32}
                        inactiveSlideOpacity={1}
                        inactiveSlideScale={1}
                        sliderHeight={180}
                        itemHeight={160}
                        loop
                      />
                    </View>
                  </BasicView>
                </>
              )}
            </>
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  ratingCardContent: {
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 8,
    paddingLeft: 15,
  },
  ratingStarsContainer: {
    marginVertical: 10,
  },
  mainInfoContainer: {
    flex: 0.75,
  },
  typeContainer: {
    marginTop: 10,
  },
  statusBlock: {
    marginVertical: 15,
  },
  ratingSummaryContainer: {
    flex: 0.25,
    alignItems: 'center',
  },
  sectionContainer: {
    marginTop: 15,
    marginBottom: 25,
  },
});

export default Dialysis;