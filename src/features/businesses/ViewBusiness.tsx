import React, {useEffect, useState, useCallback} from 'react';
import {
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Linking,
  RefreshControl,
} from 'react-native';
import styled from 'styled-components/native';
import {useSelector} from 'react-redux';

import {useAppDispatch, RootState} from '../../app/store';
import {BasicView} from '../../components/BasicView';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import Avatar from '../../components/Avatar';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {getBusiness} from './businessesSlice';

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

const Border = styled.View`
  border-bottom-width: 1px;
  border-bottom-color: ${colors.alsoLightGrey};
`;

const BusinessTypeWrapper = styled.View`
  margin-top: 10px;
`;

function ViewBusiness({route}: any) {
  const {id} = route.params;
  const dispatch = useAppDispatch();

  const {loading, business} = useSelector(
    (state: RootState) => state.businesses,
  );

  const [refreshing, setRefreshing] = useState(false);

  const loadBusiness = useCallback(async () => {
    await dispatch(getBusiness({id}));
  }, [dispatch, id]);

  useEffect(() => {
    loadBusiness();
  }, [loadBusiness]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadBusiness();
    } finally {
      setRefreshing(false);
    }
  }, [loadBusiness]);

  const handleGetDirections = () => {
    if (!business?.latitude || !business?.longitude) {
      return;
    }

    Linking.openURL(`geo:${business.latitude},${business.longitude}`);
  };

  return (
    <SafeAreaView style={{flex: 1}}>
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

          {business && !loading && (
            <>
              <ProfileHeaderContainer>
                <ProfileHeader>
                  <ProfileAvatarContainer>
                    <Avatar name={business.name} dimensions={120} />
                  </ProfileAvatarContainer>
                </ProfileHeader>
              </ProfileHeaderContainer>

              <BasicView>
                <TextView
                  fontSize={26}
                  color={colors.darkGrey}
                  type="tabHeading">
                  {business.name}
                </TextView>

                <BusinessTypeWrapper>
                  <TextView
                    fontSize={14}
                    color={colors.secondaryOrange}
                    type="semiBold">
                    {business.type}
                  </TextView>
                </BusinessTypeWrapper>
              </BasicView>

              <BasicView>
                <TextView fontSize={13} color={colors.darkGrey} type="regular">
                  {business.bio}
                </TextView>
              </BasicView>

              <BasicView>
                <Button
                  loading={loading}
                  onPress={handleGetDirections}
                  backgroundColor={colors.darkGrey}
                  height={55}
                  elevation={4}>
                  <ButtonText>Get Directions</ButtonText>
                </Button>
              </BasicView>

              <Border />
            </>
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default ViewBusiness;