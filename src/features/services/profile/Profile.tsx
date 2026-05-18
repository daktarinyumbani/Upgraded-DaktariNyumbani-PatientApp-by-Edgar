import React, {useCallback, useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Dimensions,
  ActivityIndicator,
  ToastAndroid,
  StyleSheet,
  FlatList,
  RefreshControl,
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import styled from 'styled-components/native';
import {useSelector} from 'react-redux';

import {RootState, useAppDispatch} from '../../../app/store';
import {BasicView} from '../../../components/BasicView';
import {PageContainer} from '../../../components/PageContainer';
import TextView from '../../../components/TextView';
import {globalStyles} from '../../../style/global';
import {colors} from '../../../utils/colors';
import Avatar from '../../../components/Avatar';
import {RowView} from '../../../components/Views';
import Button from '../../../components/Button';
import {ButtonText} from '../../../components/ButtonText';
import Card from '../../../components/Card';
import RatingStars from '../../../components/RatinsStars';
import ConfirmModal from './modals/ConfirmModal';
import {getProvider} from '../serviceProvidersSlice';
import {currencyFormatter, getAverageRating} from '../../../utils/utilts';
import {
  postRequest,
  ServiceRequestDTO,
} from '../../consultations/serviceRequestSlice';

const CONSULTATION_STACK_ROUTE = 'ConsultationsStack';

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

const RatingCardItem = ({item}: any) => {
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
        <View style={styles.ratingStarsWrap}>
          <RatingStars rating={item.rating} />
        </View>

        <TextView color={colors.darkGrey} type="light" fontSize={20}>
          {item.comment}
        </TextView>
      </View>
    </Card>
  );
};

function Profile({navigation, route}: any) {
  const {id, service} = route.params;
  const dispatch = useAppDispatch();

  const [dateTime, setDateTime] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const serviceRequestsState = useSelector(
    (state: RootState) => state.serviceRequests,
  );
  const requestLoading = serviceRequestsState.loadingSingle;

  const {loading, provider} = useSelector(
    (state: RootState) => state.serviceProviders,
  );

  const providerReviews = Array.isArray(provider?.reviews)
    ? provider.reviews
    : [];

  const loadProvider = useCallback(async () => {
    await dispatch(getProvider({id}));
  }, [dispatch, id]);

  useEffect(() => {
    loadProvider();
  }, [loadProvider]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadProvider();
    } finally {
      setRefreshing(false);
    }
  }, [loadProvider]);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const setDisappearMessage = (text: string) => {
    setMessage(text);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const navigateToConsultation = (result: any) => {
    const createdRequestId =
      result?.data?.request?.id ??
      result?.data?.id ??
      result?.request?.id ??
      result?.id;

    if (!createdRequestId) {
      return false;
    }

    navigation.navigate(CONSULTATION_STACK_ROUTE, {
      screen: 'ViewConsultation',
      params: {id: createdRequestId},
    });

    return true;
  };

  const sendRequest = async (selectedDateTime?: any) => {
    if (!provider || !service) {
      setDisappearMessage('Provider information is not available.');
      return;
    }

    const serviceFind: any = provider?.services?.find(
      (x: any) => x.key === service.key,
    );

    if (!serviceFind?.id || !provider.id) {
      setDisappearMessage('Unable to process request. Please try again later.');
      return;
    }

    const finalDate = selectedDateTime || dateTime || new Date();

    const data: ServiceRequestDTO = {
      service_id: serviceFind.id,
      service_provider_id: provider.id,
      date: finalDate as any,
    };

    try {
      const result = await dispatch(postRequest(data)).unwrap();

      if (result?.status) {
        ToastAndroid.show('Request sent successfully!', ToastAndroid.SHORT);

        const navigated = navigateToConsultation(result);

        if (!navigated) {
          setDisappearMessage(
            'Request was created, but the consultation page could not be opened.',
          );
        }
      } else {
        setDisappearMessage(
          'Unable to process request. Please try again later.',
        );
      }
    } catch (error) {
      console.log('error');
      console.log(error);
      setDisappearMessage('Unable to process request. Please try again later.');
    }
  };

  const confirmAppointment = (selectedDateTime: any) => {
    setDateTime(selectedDateTime);
    toggleModal();
    sendRequest(selectedDateTime);
  };

  const makeRequest = () => {
    sendRequest();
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
          {loading && !refreshing ? (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          ) : null}

          {provider && !loading ? (
            <>
              <ProfileHeaderContainer>
                <ProfileHeader>
                  <ProfileAvatarContainer>
                    <Avatar
                      name={`${provider.user.first_name} ${provider.user.last_name}`}
                      dimensions={120}
                    />
                  </ProfileAvatarContainer>
                </ProfileHeader>
              </ProfileHeaderContainer>

              <BasicView>
                <RowView>
                  <View style={styles.profileMainInfo}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      {`${provider.user.first_name} ${provider.user.last_name}`}
                    </TextView>

                    <View style={styles.specialtyWrap}>
                      <TextView
                        fontSize={14}
                        color={colors.secondaryOrange}
                        type="semiBold">
                        {provider.specialty.name}
                      </TextView>
                    </View>

                    <View style={styles.statusWrap}>
                      <TextView
                        fontSize={14}
                        color={colors.justGrey}
                        type="light">
                        <FontAwesome5
                          name="circle"
                          iconStyle="solid"
                          color={
                            provider.available
                              ? colors.successGreen
                              : colors.warningYellow
                          }
                          size={11}
                        />{' '}
                        {provider.available ? 'Available' : 'Not Available'}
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
                        {provider.address}
                      </TextView>
                    </View>

                    <AltPillView>
                      <TextView
                        fontSize={12}
                        color={colors.white}
                        type="regular">
                        {currencyFormatter.format(provider.cost)}
                      </TextView>
                    </AltPillView>
                  </View>

                  <View style={styles.ratingSummaryWrap}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light">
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
                      {providerReviews.length > 0
                        ? getAverageRating(providerReviews)
                        : 'N/A'}
                    </TextView>
                  </View>
                </RowView>
              </BasicView>

              <BasicView>
                {service ? (
                  <>
                    {service.key === 'hospital_doctor' ? (
                      <Button
                        loading={requestLoading}
                        onPress={toggleModal}
                        backgroundColor={colors.darkGrey}
                        height={55}
                        elevation={4}>
                        <ButtonText>Make Appointment</ButtonText>
                      </Button>
                    ) : (
                      <Button
                        loading={requestLoading}
                        onPress={makeRequest}
                        backgroundColor={colors.darkGrey}
                        height={55}
                        elevation={4}>
                        <ButtonText>Request {service.name}</ButtonText>
                      </Button>
                    )}
                  </>
                ) : null}

                <BasicView style={globalStyles.centerView}>
                  <TextView fontSize={12} color={colors.dangerRed}>
                    {message}
                  </TextView>
                </BasicView>
              </BasicView>

              <Border />

              <BasicView style={styles.aboutSection}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  About
                </TextView>
                <TextView fontSize={12} color={colors.darkGrey} type="regular">
                  {provider.bio}
                </TextView>
              </BasicView>

              {providerReviews.length > 0 ? (
                <>
                  <Border />

                  <BasicView style={styles.aboutSection}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Ratings
                    </TextView>

                    <View>
                      <FlatList
                        data={providerReviews}
                        keyExtractor={(item, index) =>
                          String(item?.id ?? item?._id ?? `review-${index}`)
                        }
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.ratingListContent}
                        ItemSeparatorComponent={() => (
                          <View style={styles.ratingSeparator} />
                        )}
                        renderItem={({item}) => <RatingCardItem item={item} />}
                      />
                    </View>
                  </BasicView>
                </>
              ) : null}
            </>
          ) : null}
        </PageContainer>
      </ScrollView>

      <ConfirmModal
        cancel={toggleModal}
        visible={isModalVisible}
        confirm={confirmAppointment}
      />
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
  ratingStarsWrap: {
    marginVertical: 10,
  },
  profileMainInfo: {
    flex: 0.75,
  },
  specialtyWrap: {
    marginTop: 10,
  },
  statusWrap: {
    marginVertical: 15,
  },
  ratingSummaryWrap: {
    flex: 0.25,
    alignItems: 'center',
  },
  aboutSection: {
    marginTop: 15,
    marginBottom: 25,
  },
  ratingListContent: {
    paddingRight: 16,
  },
  ratingSeparator: {
    width: 12,
  },
});

export default Profile;