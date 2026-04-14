import React from 'react';
import {SafeAreaView, ScrollView, StyleSheet, View} from 'react-native';
import {useSelector} from 'react-redux';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import Avatar from '../../components/Avatar';
import {colors} from '../../utils/colors';
import type {RootState} from '../../app/store';

function Account() {
  const {user} = useSelector((state: RootState) => state.user);

  if (!user) {
    return (
      <SafeAreaView>
        <ScrollView
          horizontal={false}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled">
          <PageContainer>
            <BasicView style={styles.centerContent}>
              <TextView
                fontSize={20}
                color={colors.darkGrey}
                type="pageSubHeading">
                No user data available
              </TextView>
            </BasicView>
          </PageContainer>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <View style={styles.profileAvatarContainer}>
              <Avatar
                name={`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim()}
                dimensions={120}
              />
            </View>
          </BasicView>

          <BasicView style={styles.centerContent}>
            <TextView
              fontSize={32}
              color={colors.primaryBlue}
              type="pageSubHeading">
              {`${user.first_name ?? ''} ${user.last_name ?? ''}`.trim()}
            </TextView>

            <View style={styles.locationRow}>
              <FontAwesome5
                name="map-marker-alt"
                iconStyle="solid"
                color={colors.darkGrey}
                size={30}
              />
              <TextView
                fontSize={26}
                color={colors.darkGrey}
                type="tabHeading">
                {user.location?.address ?? ''}
              </TextView>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  profileAvatarContainer: {
    alignItems: 'center',
  },
  centerContent: {
    alignItems: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});

export default Account;