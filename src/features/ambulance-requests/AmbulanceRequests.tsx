import React, {useEffect, useCallback, useMemo} from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  View,
} from 'react-native';
import {ActivityIndicator} from 'react-native-paper';
import dayjs from 'dayjs';
import {useSelector} from 'react-redux';
import {useAppDispatch} from '../../app/store';
import type {RootState} from '../../app/store';

import {BasicView} from '../../components/BasicView';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import {getAmbulanceRequests} from '../ambulance/ambulanceSlice';

const BRAND_ORANGE = colors.secondaryOrange;
const BRAND_BLUE = colors.lightBlue;
const BRAND_WHITE = colors.white;
const SOFT_BLUE = '#EEF8FD';
const SOFT_ORANGE = '#FFF4EA';
const BORDER_COLOR = '#E6EEF5';
const TEXT_DARK = '#18324A';
const TEXT_MUTED = '#6E7F91';

const getInitials = (name: string) => {
  const parts = name.trim().split(' ').filter(Boolean);

  if (parts.length === 0) {
    return 'AM';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const getStatusMeta = (status?: string) => {
  const value = String(status ?? 'pending').toLowerCase();

  if (['approved', 'accepted', 'confirmed', 'assigned'].includes(value)) {
    return {
      label: 'Confirmed',
      backgroundColor: SOFT_BLUE,
      textColor: BRAND_BLUE,
    };
  }

  if (['completed', 'done', 'finished'].includes(value)) {
    return {
      label: 'Completed',
      backgroundColor: '#EAF7FF',
      textColor: BRAND_BLUE,
    };
  }

  if (['cancelled', 'canceled', 'rejected', 'failed'].includes(value)) {
    return {
      label: 'Cancelled',
      backgroundColor: '#F3F5F7',
      textColor: '#7B8794',
    };
  }

  return {
    label: 'Pending',
    backgroundColor: SOFT_ORANGE,
    textColor: BRAND_ORANGE,
  };
};

const getRequestTimestamp = (item: any) => {
  return (
    item?.created_at ||
    item?.createdAt ||
    item?.requested_at ||
    item?.requestedAt ||
    item?.request_date ||
    item?.requestDate ||
    item?.submitted_at ||
    item?.submittedAt ||
    item?.date ||
    null
  );
};

type AmbulanceRequestCardProps = {
  item: any;
  index: number;
  onPress: () => void;
};

const AmbulanceRequestCard = ({
  item,
  index,
  onPress,
}: AmbulanceRequestCardProps) => {
  const companyName = item?.ambulance?.company_name ?? 'Unknown Company';
  const ambulanceType = item?.ambulance?.type ?? 'Standard Ambulance';
  const requestStatus = getStatusMeta(item?.status);

  const requestTimestamp = getRequestTimestamp(item);
  const requestDate = requestTimestamp ? dayjs(requestTimestamp) : null;

  const formattedDate = requestDate?.isValid()
    ? requestDate.format('ddd, MMM D, YYYY')
    : 'Date not set';

  const formattedTime = requestDate?.isValid()
    ? requestDate.format('h:mm:ss A')
    : 'Time not set';

  const accentColor = index % 2 === 0 ? BRAND_BLUE : BRAND_ORANGE;
  const accentSoftColor = index % 2 === 0 ? SOFT_BLUE : SOFT_ORANGE;

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{color: '#EAF3F8'}}
      style={({pressed}) => [
        styles.card,
        {borderLeftColor: accentColor},
        pressed ? styles.cardPressed : undefined,
      ]}>
      <View style={styles.cardTopRow}>
        <View style={styles.providerWrap}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: accentSoftColor,
                borderColor: accentColor,
              },
            ]}>
            <TextView type="semiBold" color={accentColor} fontSize={16}>
              {getInitials(companyName)}
            </TextView>
          </View>

          <View style={styles.nameWrap}>
            <TextView type="semiBold" color={TEXT_DARK} fontSize={16}>
              {companyName}
            </TextView>

            <TextView color={TEXT_MUTED} fontSize={13}>
              {ambulanceType}
            </TextView>
          </View>
        </View>

        <View
          style={[
            styles.statusBadge,
            {backgroundColor: requestStatus.backgroundColor},
          ]}>
          <TextView
            type="semiBold"
            color={requestStatus.textColor}
            fontSize={11}>
            {requestStatus.label}
          </TextView>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <View style={[styles.infoBox, {backgroundColor: SOFT_BLUE}]}>
          <TextView color={TEXT_MUTED} fontSize={11}>
            Request Date
          </TextView>
          <TextView type="semiBold" color={TEXT_DARK} fontSize={13}>
            {formattedDate}
          </TextView>
        </View>

        <View style={[styles.infoBox, {backgroundColor: SOFT_ORANGE}]}>
          <TextView color={TEXT_MUTED} fontSize={11}>
            Request Time
          </TextView>
          <TextView type="semiBold" color={TEXT_DARK} fontSize={13}>
            {formattedTime}
          </TextView>
        </View>
      </View>

      <View style={styles.notesBox}>
        <TextView color={TEXT_MUTED} fontSize={11}>
          Request Summary
        </TextView>
        <TextView color={TEXT_DARK} fontSize={13}>
          Requested {ambulanceType} from {companyName}.
        </TextView>
      </View>

      <View style={styles.footerRow}>
        <View style={styles.brandHint}>
          <View style={[styles.brandDot, {backgroundColor: accentColor}]} />
          <TextView color={TEXT_MUTED} fontSize={12}>
            Open ambulance request
          </TextView>
        </View>

        <View style={styles.actionButton}>
          <TextView type="semiBold" color={BRAND_WHITE} fontSize={12}>
            View Details
          </TextView>
        </View>
      </View>
    </Pressable>
  );
};

function AmbulanceRequests({navigation}: any) {
  const dispatch = useAppDispatch();

  const {loading, requests} = useSelector(
    (state: RootState) => state.ambulance,
  );

  const handledRequests = useMemo(() => {
    return Array.isArray(requests) ? requests : [];
  }, [requests]);

  const callGetAmbulanceRequests = useCallback(() => {
    dispatch(getAmbulanceRequests());
  }, [dispatch]);

  useEffect(() => {
    callGetAmbulanceRequests();
  }, [callGetAmbulanceRequests]);

  const renderItem = useCallback(
    ({item, index}: any) => (
      <AmbulanceRequestCard
        item={item}
        index={index}
        onPress={() =>
          navigation.navigate('ViewAmbulanceRequest', {id: item.id})
        }
      />
    ),
    [navigation],
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <BasicView style={globalStyles.marginTop10}>
          <TextView type="semiBold" color={TEXT_DARK} fontSize={23}>
            Ambulance Requests
          </TextView>

          <TextView color={TEXT_MUTED} fontSize={13}>
            Review ambulance requests and open any item for full details.
          </TextView>
        </BasicView>

        {loading && handledRequests.length === 0 ? (
          <BasicView style={styles.loaderWrap}>
            <ActivityIndicator size={32} color={BRAND_ORANGE} />
          </BasicView>
        ) : handledRequests.length === 0 ? (
          <BasicView style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>
              <View style={[styles.emptyDot, {backgroundColor: BRAND_BLUE}]} />
              <View
                style={[styles.emptyDot, {backgroundColor: BRAND_ORANGE}]}
              />
            </View>

            <TextView
              type="semiBold"
              color={TEXT_DARK}
              align="center"
              fontSize={16}>
              No ambulance requests found
            </TextView>

            <TextView color={TEXT_MUTED} align="center" fontSize={13}>
              New ambulance requests will appear here once available.
            </TextView>
          </BasicView>
        ) : (
          <FlatList
            data={handledRequests}
            keyExtractor={(item, index) => String(item?.id ?? index)}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            onRefresh={callGetAmbulanceRequests}
            refreshing={loading}
          />
        )}
      </PageContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  loaderWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 28,
  },
  emptyCard: {
    marginTop: 24,
    backgroundColor: BRAND_WHITE,
    borderRadius: 18,
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    alignItems: 'center',
  },
  emptyIconWrap: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  emptyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 4,
  },
  card: {
    backgroundColor: BRAND_WHITE,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.97,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  providerWrap: {
    flexDirection: 'row',
    flex: 1,
    marginRight: 10,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 1,
  },
  nameWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  divider: {
    height: 1,
    backgroundColor: '#EDF2F6',
    marginVertical: 14,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  infoBox: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  notesBox: {
    marginTop: 14,
    backgroundColor: '#FAFCFE',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#EEF3F7',
  },
  footerRow: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EDF2F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandHint: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  brandDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  actionButton: {
    backgroundColor: BRAND_ORANGE,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});

export default AmbulanceRequests;