import React, {useCallback, useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  ActivityIndicator,
  Linking,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import styled from 'styled-components/native';
import {useSelector} from 'react-redux';
import {useAppDispatch, RootState} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {BasicView} from '../../components/BasicView';
import RatingModal from './modals/RatingModal';
import {TouchableInfo} from '../../components/list/TouchableInfo';
import {globalStyles} from '../../style/global';
import {getRequest, postRating} from './serviceRequestSlice';
import {currencyFormatter} from '../../utils/utilts';
import RatingStars from '../../components/RatinsStars';
import PaymentInstructionsModal from './modals/PaymentInstructionsModal';

const ProfileAvatarContainer = styled.View`
  align-items: flex-start;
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

const SimpleCard = styled.View`
  border-width: 1px;
  border-color: ${colors.justGrey};
  padding: 10px;
  border-radius: 12px;
  margin-top: 10px;
`;

type Props = {
  route: {
    params: {
      id: string | number;
    };
  };
};

type ReviewPayload = {
  comment: string;
  rating: number;
};

function ViewConsultation({route}: Props) {
  const requestId = String(route.params.id);
  const dispatch = useAppDispatch();

  const {loadingSingle, request, error} = useSelector(
    (state: RootState) => state.serviceRequests,
  );

  const [isModalVisible, setModalVisible] = useState(false);
  const [isPaymentsModalVisible, setPaymentsModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const serviceProvider = request?.service_provider;
  const service = request?.service;
  const review = request?.review;

  const loadRequest = useCallback(async () => {
    await dispatch(getRequest(requestId));
  }, [dispatch, requestId]);

  useEffect(() => {
    loadRequest();
  }, [loadRequest]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadRequest();
    } finally {
      setRefreshing(false);
    }
  }, [loadRequest]);

  const postReview = ({comment, rating}: ReviewPayload) => {
    setModalVisible(false);

    dispatch(
      postRating({
        comment,
        rating: String(rating),
        service_request_id: requestId,
      }),
    )
      .unwrap()
      .then(result => {
        if (result.status) {
          loadRequest();
        }
      })
      .catch(err => {
        console.log('error');
        console.log(err);
      });
  };

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const togglePaymentsModal = () => {
    setPaymentsModalVisible(prev => !prev);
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
          {loadingSingle && !refreshing && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {error && (
            <BasicView style={globalStyles.marginTop20}>
              <TextView align="center" color={colors.dangerRed} fontSize={14}>
                {error}
              </TextView>
            </BasicView>
          )}

          {request && serviceProvider && service && (
            <>
              <BasicView style={styles.headerSection}>
                <ProfileAvatarContainer>
                  <Avatar
                    name={`${serviceProvider.user.first_name} ${serviceProvider.user.last_name}`}
                    dimensions={90}
                  />
                </ProfileAvatarContainer>

                <View style={styles.providerInfo}>
                  <TextView
                    fontSize={26}
                    color={colors.darkGrey}
                    type="tabHeading">
                    {`${serviceProvider.user.first_name} ${serviceProvider.user.last_name}`}
                  </TextView>

                  <View style={styles.specialtyContainer}>
                    <TextView
                      fontSize={14}
                      color={colors.secondaryOrange}
                      type="semiBold">
                      {serviceProvider.specialty.name} | {service.name}
                    </TextView>
                  </View>

                  <View style={styles.statusContainer}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light"
                      textTransform="uppercase">
                      <FontAwesome5
                        name="circle"
                        color={
                          request.status.toUpperCase() === 'COMPLETE'
                            ? colors.successGreen
                            : colors.justGrey
                        }
                        size={11}
                        iconStyle="solid"
                      />{' '}
                      {request.status}
                    </TextView>
                  </View>

                  <AltPillView>
                    <TextView fontSize={12} color={colors.white} type="regular">
                      {currencyFormatter.format(serviceProvider.cost)}
                    </TextView>
                  </AltPillView>
                </View>
              </BasicView>

              <Border />

              <BasicView style={styles.sectionSpacing}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  Rating &amp; Contact Details
                </TextView>

                <TouchableInfo
                  onPress={() => {
                    Linking.openURL(`tel:${serviceProvider.user.phone}`);
                  }}>
                  <TextView
                    fontSize={14}
                    color={colors.darkGrey}
                    type="regular">
                    <FontAwesome5
                      name="phone"
                      color={colors.successGreen}
                      size={15}
                      iconStyle="solid"
                    />{' '}
                    {serviceProvider.user.phone}
                  </TextView>
                </TouchableInfo>

                {!review && (
                  <Button
                    onPress={toggleModal}
                    backgroundColor={colors.darkGrey}
                    height={55}
                    elevation={4}>
                    <ButtonText>Rate Service</ButtonText>
                  </Button>
                )}
              </BasicView>

              <Border />

              <BasicView style={styles.sectionSpacing}>
                <BasicView>
                  <TouchableOpacity
                    onPress={togglePaymentsModal}
                    style={styles.paymentButton}>
                    <Text style={styles.paymentButtonText}>Make Payment</Text>
                  </TouchableOpacity>
                </BasicView>
              </BasicView>

              {review && (
                <>
                  <Border />

                  <BasicView style={styles.sectionSpacing}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Review
                    </TextView>

                    <SimpleCard>
                      <View style={styles.reviewContent}>
                        <View style={styles.reviewStarsContainer}>
                          <RatingStars rating={review.rating} />
                        </View>

                        <TextView
                          color={colors.darkGrey}
                          type="light"
                          fontSize={20}>
                          {review.comment}
                        </TextView>
                      </View>
                    </SimpleCard>
                  </BasicView>
                </>
              )}
            </>
          )}
        </PageContainer>
      </ScrollView>

      <RatingModal
        cancel={toggleModal}
        confirm={postReview}
        visible={isModalVisible}
      />

      <PaymentInstructionsModal
        cancel={togglePaymentsModal}
        visible={isPaymentsModalVisible}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerSection: {
    marginBottom: 25,
  },
  providerInfo: {
    flex: 0.75,
  },
  specialtyContainer: {
    marginTop: 10,
  },
  statusContainer: {
    marginVertical: 15,
  },
  sectionSpacing: {
    marginTop: 15,
    marginBottom: 25,
  },
  paymentButton: {
    backgroundColor: colors.primaryBlue,
    alignItems: 'center',
    borderRadius: 10,
  },
  paymentButtonText: {
    padding: 10,
    color: colors.white,
    fontSize: 20,
  },
  reviewContent: {
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 8,
    paddingLeft: 15,
  },
  reviewStarsContainer: {
    marginVertical: 10,
  },
});

export default ViewConsultation;