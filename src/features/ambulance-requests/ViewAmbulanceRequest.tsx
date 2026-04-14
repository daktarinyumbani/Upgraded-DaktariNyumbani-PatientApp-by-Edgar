import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Image,
  ActivityIndicator,
  Linking,
  StyleSheet,
} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import styled from 'styled-components/native';
import {useSelector} from 'react-redux';
import type {RootState} from '../../app/store';
import {useAppDispatch} from '../../app/store';

import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';

import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import {RowView} from '../../components/Views';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {BasicView} from '../../components/BasicView';
import RatingModal from '../consultations/modals/RatingModal';
import {TouchableInfo} from '../../components/list/TouchableInfo';
import {globalStyles} from '../../style/global';
import {currencyFormatter} from '../../utils/utilts';
import RatingStars from '../../components/RatinsStars';
import {SITE_URL} from '../../utils/config';
import PaymentInstructionsModal from '../consultations/modals/PaymentInstructionsModal';
import {
  getAmbulanceRequest,
  postAmbulanceRating,
} from '../ambulance/ambulanceSlice';

interface PaymentMethod {
  id?: number | string;
  name: string;
  number: string;
  image: string;
}

interface RatingPayload {
  comment: string;
  rating: number;
}

interface RatingResponse {
  status?: boolean;
  message?: string;
}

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

const SimpleTouchableCard = styled.TouchableOpacity`
  border-width: 1px;
  border-color: ${colors.justGrey};
  padding: 10px;
  border-radius: 12px;
  margin-top: 10px;
`;

function ViewAmbulanceRequest({route}: any) {
  const id = Number(route.params.id);
  const dispatch = useAppDispatch();

  const {loading, request} = useSelector(
    (state: RootState) => state.ambulance,
  );
  const {config} = useSelector((state: RootState) => state.user);

  const [isModalVisible, setModalVisible] = useState(false);
  const [isPaymentsModalVisible, setPaymentsModalVisible] = useState(false);
  const [currentPaymentInstructions, setCurrentPaymentInstructions] =
    useState<PaymentMethod | null>(null);

  useEffect(() => {
    dispatch(getAmbulanceRequest({id}));
  }, [dispatch, id]);

  const postReview = async ({comment, rating}: RatingPayload) => {
    toggleModal();

    try {
      const result = (await dispatch(
        postAmbulanceRating({
          comment,
          rating,
          service_request_id: id,
        }),
      ).unwrap()) as RatingResponse;

      if (result?.status) {
        dispatch(getAmbulanceRequest({id}));
      }
    } catch (error: unknown) {
      console.log('error');
      console.log(error);
    }
  };

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const togglePaymentsModal = () => {
    setPaymentsModalVisible(prev => !prev);
  };

  const ambulancePhone = request?.ambulance?.user?.phone ?? null;
  const reviewRating = request?.review?.rating ?? 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          {loading && (
            <BasicView style={globalStyles.marginTop30}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
            </BasicView>
          )}

          {request?.ambulance && (
            <>
              <BasicView style={styles.headerSection}>
                <ProfileAvatarContainer>
                  <Avatar
                    name={`${request.ambulance.company_name}`}
                    dimensions={90}
                  />
                </ProfileAvatarContainer>

                <View style={styles.mainDetails}>
                  <TextView
                    fontSize={26}
                    color={colors.darkGrey}
                    type="tabHeading">
                    {request.ambulance.company_name}
                  </TextView>

                  <View style={styles.typeRow}>
                    <TextView
                      fontSize={14}
                      color={colors.secondaryOrange}
                      type="semiBold"
                      textTransform="capitalize">
                      <FontAwesome5
                        name={
                          request.ambulance.type === 'air'
                            ? 'helicopter'
                            : 'ambulance'
                        }
                        iconStyle="solid"
                        color={colors.darkGrey}
                        size={13}
                      />{' '}
                      {request.ambulance.type}
                    </TextView>
                  </View>

                  <View style={styles.statusRow}>
                    <TextView
                      fontSize={14}
                      color={colors.justGrey}
                      type="light"
                      textTransform="uppercase">
                      <FontAwesome5
                        name="circle"
                        iconStyle="solid"
                        color={
                          request.status?.toUpperCase() === 'COMPLETE'
                            ? colors.successGreen
                            : colors.justGrey
                        }
                        size={11}
                      />{' '}
                      {request.status}
                    </TextView>
                  </View>

                  <AltPillView>
                    <TextView fontSize={12} color={colors.white} type="regular">
                      {currencyFormatter.format(request.ambulance.cost)}
                    </TextView>
                  </AltPillView>
                </View>
              </BasicView>

              <Border />

              <BasicView style={styles.sectionBlock}>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  Rating &amp; Contact Details
                </TextView>

                {ambulancePhone ? (
                  <TouchableInfo
                    onPress={() => {
                      Linking.openURL(`tel:${ambulancePhone}`);
                    }}>
                    <TextView
                      fontSize={14}
                      color={colors.darkGrey}
                      type="regular">
                      <FontAwesome5
                        name="phone"
                        iconStyle="solid"
                        color={colors.successGreen}
                        size={15}
                      />{' '}
                      {ambulancePhone}
                    </TextView>
                  </TouchableInfo>
                ) : (
                  <TextView
                    fontSize={14}
                    color={colors.justGrey}
                    type="regular">
                    Phone number not available
                  </TextView>
                )}

                {!request.review && (
                  <Button
                    onPress={toggleModal}
                    backgroundColor={colors.darkGrey}
                    height={55}
                    elevation={4}>
                    <ButtonText>Rate Service</ButtonText>
                  </Button>
                )}
              </BasicView>

              {config && (
                <>
                  <Border />

                  <BasicView style={styles.sectionBlock}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Payment Details
                    </TextView>

                    {config?.payment_methods?.map(
                      (singleConfig: PaymentMethod, index: number) => (
                        <SimpleTouchableCard
                          key={singleConfig.id ?? `${singleConfig.name}-${index}`}
                          onPress={() => {
                            setCurrentPaymentInstructions(singleConfig);
                            togglePaymentsModal();
                          }}>
                          <RowView style={styles.paymentRow}>
                            <View style={styles.paymentImageWrapper}>
                              <Image
                                source={{
                                  uri: `${SITE_URL}${singleConfig.image}`,
                                }}
                                style={styles.paymentImage}
                                resizeMode="contain"
                              />
                            </View>

                            <View style={styles.paymentTextWrapper}>
                              <TextView
                                fontSize={16}
                                color={colors.darkGrey}
                                type="semiBold">
                                {singleConfig.name}
                              </TextView>
                              <TextView
                                fontSize={22}
                                color={colors.darkGrey}
                                type="semiBold">
                                {singleConfig.number}
                              </TextView>
                            </View>
                          </RowView>
                        </SimpleTouchableCard>
                      ),
                    )}
                  </BasicView>
                </>
              )}

              {request.review && (
                <>
                  <Border />

                  <BasicView style={styles.sectionBlock}>
                    <TextView
                      fontSize={26}
                      color={colors.darkGrey}
                      type="tabHeading">
                      Review
                    </TextView>

                    <SimpleCard>
                      <View style={styles.reviewCardInner}>
                        <View style={styles.reviewStars}>
                          <RatingStars rating={reviewRating} />
                        </View>

                        <TextView
                          color={colors.darkGrey}
                          type="light"
                          fontSize={20}>
                          {request.review.comment}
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

      {currentPaymentInstructions && (
        <PaymentInstructionsModal
          cancel={togglePaymentsModal}
          paymentMethod={currentPaymentInstructions}
          visible={isPaymentsModalVisible}
        />
      )}
    </SafeAreaView>
  );
}

export default ViewAmbulanceRequest;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerSection: {
    marginBottom: 25,
  },
  mainDetails: {
    flex: 0.75,
  },
  typeRow: {
    marginTop: 10,
  },
  statusRow: {
    marginVertical: 15,
  },
  sectionBlock: {
    marginTop: 15,
    marginBottom: 25,
  },
  paymentRow: {
    alignItems: 'center',
  },
  paymentImageWrapper: {
    flex: 0.45,
  },
  paymentImage: {
    width: '80%',
    height: 70,
  },
  paymentTextWrapper: {
    flex: 0.55,
  },
  reviewCardInner: {
    flex: 1,
    paddingVertical: 5,
    paddingHorizontal: 8,
    paddingLeft: 15,
  },
  reviewStars: {
    marginVertical: 10,
  },
});