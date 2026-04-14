import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Image,
  StyleSheet,
} from 'react-native';
import {useSelector} from 'react-redux';
import styled from 'styled-components/native';
import AntDesign from '@react-native-vector-icons/ant-design';
import {Divider} from 'react-native-paper';
import Pdf from 'react-native-pdf';

import {RootState} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import Avatar from '../../components/Avatar';
import FloatBtn from '../../components/FloatBtn';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';

type ProfileBusiness = {
  name?: string;
  business_type?: string;
  phone?: string;
  latitude?: number | string | null;
  address?: string;
  bio?: string;
  doc_url?: string;
  [key: string]: any;
};

type ProfileUser = {
  first_name?: string;
  last_name?: string;
  business?: ProfileBusiness | null;
  [key: string]: any;
};

const ProfileAvatarContainer = styled.View`
  align-items: center;
`;

const Profile = ({navigation}: any) => {
  const {user} = useSelector(
    (state: RootState) =>
      state.user as {
        user: ProfileUser | null;
      },
  );

  const business = user?.business ?? null;
  const fullName = `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim();
  const businessType = business?.business_type ?? '';
  const businessTypeLabel = businessType
    ? `${businessType.charAt(0).toUpperCase()}${businessType.slice(1)} informations.`
    : 'Business informations.';
  const docUrl = business?.doc_url ?? '';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <ProfileAvatarContainer>
              <Avatar name={fullName} dimensions={80} />
            </ProfileAvatarContainer>
          </BasicView>

          <BasicView style={styles.centered}>
            <TextView
              fontSize={18}
              color={colors.primaryBlue}
              type="pageSubHeading">
              {fullName}
            </TextView>
          </BasicView>

          <View style={styles.dividerWrapper}>
            <Divider />
          </View>

          <BasicView style={styles.infoTitleWrap}>
            <Text style={styles.infoTitle}>{businessTypeLabel}</Text>
          </BasicView>

          <BasicView style={styles.infoRow}>
            <View style={styles.iconRow}>
              <AntDesign
                name="user"
                style={styles.iconSpacing}
                color={colors.primaryBlue}
                size={18}
              />
              <Text>{business?.name ?? ''}</Text>
            </View>

            <View style={styles.iconRow}>
              <AntDesign
                name="phone"
                style={styles.iconSpacing}
                color={colors.primaryBlue}
                size={18}
              />
              <Text>{business?.phone ?? ''}</Text>
            </View>
          </BasicView>

          <BasicView style={styles.sectionRow}>
            <View style={styles.iconRow}>
              <AntDesign
                name="environment"
                style={styles.iconSpacing}
                color={colors.primaryBlue}
                size={18}
              />
              <Text>{business?.latitude ? business?.address ?? '' : ''}</Text>
            </View>
          </BasicView>

          <BasicView style={styles.sectionRow}>
            <View style={styles.iconRow}>
              <AntDesign
                name="folder-open"
                style={styles.iconSpacing}
                color={colors.primaryBlue}
                size={18}
              />
              <Text>{business?.bio ?? 'No biography'}</Text>
            </View>
          </BasicView>

          <BasicView style={styles.sectionRow}>
            <View style={styles.iconRow}>
              <AntDesign
                name="file-text"
                style={styles.iconSpacing}
                color={colors.primaryBlue}
                size={18}
              />

              {docUrl ? (
                <View style={[globalStyles.displayDoc, styles.docContainer]}>
                  {docUrl.toLowerCase().includes('.pdf') ? (
                    <Pdf
                      source={{uri: docUrl}}
                      style={[globalStyles.pdf, styles.docPreview]}
                      maxScale={3}
                    />
                  ) : (
                    <Image
                      source={{uri: docUrl}}
                      style={[globalStyles.pdf, styles.docPreview]}
                    />
                  )}
                </View>
              ) : (
                <View />
              )}
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>

      <FloatBtn
        onPress={() =>
          navigation.navigate('EditProfile', {
            screen: 'EditProfile',
            params: {user},
          })
        }
        iconType="ios-create-outline"
      />
    </SafeAreaView>
  );
};

export default Profile;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  centered: {
    alignItems: 'center',
  },
  dividerWrapper: {
    marginVertical: 7,
  },
  infoTitleWrap: {
    alignItems: 'center',
    marginBottom: 7,
  },
  infoTitle: {
    fontWeight: 'bold',
  },
  infoRow: {
    marginVertical: 5,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionRow: {
    marginVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconRow: {
    flexDirection: 'row',
  },
  iconSpacing: {
    marginRight: 5,
  },
  docContainer: {
    flex: 0,
    marginTop: 30,
  },
  docPreview: {
    flex: 1,
  },
});