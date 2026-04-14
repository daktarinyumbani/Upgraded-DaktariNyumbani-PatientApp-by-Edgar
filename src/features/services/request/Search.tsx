import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {useSelector} from 'react-redux';

import {RootState, useAppDispatch} from '../../../app/store';
import {BasicView} from '../../../components/BasicView';
import {PageContainer} from '../../../components/PageContainer';
import TextView from '../../../components/TextView';
import {globalStyles} from '../../../style/global';
import {colors} from '../../../utils/colors';
import FilterModal from './modals/FilterModal';
import {getCategories, searchNearby} from '../servicesSlice';

function Search({navigation, route}: any) {
  const dispatch = useAppDispatch();
  const {currentService} = route.params;

  const {loading, categories, providers} = useSelector(
    (state: RootState) => state.services,
  );

  const [isModalVisible, setModalVisible] = useState(false);
  const [specialty, setSpecialty] = useState<any>({});
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [service, setService] = useState<any>({});
  const [location, setLocation] = useState<any>({});
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    dispatch(getCategories());
  }, [dispatch]);

  const toggleModal = useCallback(() => {
    setModalVisible(prev => !prev);
  }, []);

  useEffect(() => {
    toggleModal();
  }, [toggleModal]);

  useEffect(() => {
    setResults(providers ?? []);
  }, [providers]);

  useEffect(() => {
    if (currentService) {
      setService(currentService);
    }
  }, [currentService]);

  useEffect(() => {
    if (specialty && location?.lat && location?.lng && service?.key) {
      dispatch(
        searchNearby({
          latitude: location.lat,
          longitude: location.lng,
          service: service.key,
          specialty: specialty.id,
        }),
      );
    }
  }, [dispatch, location, service, specialty]);

  const selectService = (serviceSelected: any) => {
    setService(serviceSelected);
  };

  const selectCategory = (categorySelected: any) => {
    setSpecialties(categorySelected?.specialties ?? []);
  };

  const selectSpecialty = (specialtySelected: any) => {
    setSpecialty(specialtySelected);
    toggleModal();
  };

  const selectLocation = (locationSelected: any) => {
    setLocation(locationSelected);
  };

  const selectedServiceValue =
    service &&
    Object.keys(service).length > 0 &&
    Object.getPrototypeOf(service) === Object.prototype
      ? service.key
      : service;

  const resultCountText = useMemo(() => {
    if (!results?.length) {
      return 'No providers found yet';
    }
    return `${results.length} provider${results.length > 1 ? 's' : ''} found`;
  }, [results]);

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0)?.toUpperCase() ?? '';
    const last = lastName?.charAt(0)?.toUpperCase() ?? '';
    return `${first}${last}`;
  };

  const renderProviderCard = (item: any, index: number) => {
    const firstName = item?.user?.first_name ?? '';
    const lastName = item?.user?.last_name ?? '';
    const fullName = `${firstName} ${lastName}`.trim();
    const bio = item?.bio ?? 'Professional healthcare provider available for consultation.';
    const initials = getInitials(firstName, lastName);

    return (
      <TouchableOpacity
        key={item?.id ?? index}
        activeOpacity={0.9}
        style={styles.providerCard}
        onPress={() => navigation.navigate('Profile', {id: item.id, service})}>
        <View style={styles.cardTopRow}>
          <View style={styles.avatarCircle}>
            <TextView type="semiBold" fontSize={18} color={colors.white}>
              {initials || 'DR'}
            </TextView>
          </View>

          <View style={styles.providerTextWrap}>
            <TextView type="semiBold" fontSize={17} color={colors.primaryBlue}>
              {fullName || 'Doctor'}
            </TextView>

            <View style={styles.badge}>
              <TextView
                type="semiBold"
                fontSize={11}
                color={colors.secondaryOrange}>
                Available Provider
              </TextView>
            </View>
          </View>

          <FontAwesome5
            iconStyle="solid"
            name="chevron-right"
            size={14}
            color={colors.grey}
          />
        </View>

        <View style={styles.cardDivider} />

        <TextView type="regular" fontSize={13} color={colors.darkGrey}>
          {bio}
        </TextView>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <PageContainer>
          <BasicView style={globalStyles.marginTop20}>
            <TextView type="semiBold" color={colors.primaryBlue} fontSize={30}>
              Find a doctor
            </TextView>
            <TextView
              type="regular"
              color={colors.darkGrey}
              fontSize={14}
              style={styles.subTitle}>
              Search nearby providers and view available professionals
            </TextView>
          </BasicView>

          <BasicView style={styles.filterSection}>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={toggleModal}
              activeOpacity={0.85}>
              <FontAwesome5
                iconStyle="solid"
                name="sliders-h"
                color={colors.white}
                size={14}
              />
              <TextView
                type="semiBold"
                fontSize={15}
                color={colors.white}
                style={styles.filterButtonText}>
                Filter Doctors
              </TextView>
            </TouchableOpacity>

            <View style={styles.resultsBanner}>
              <View style={styles.resultsBannerRow}>
                <View style={styles.resultsDot} />
                <TextView type="semiBold" fontSize={13} color={colors.primaryBlue}>
                  {resultCountText}
                </TextView>
              </View>

              {service?.name ? (
                <TextView type="regular" fontSize={13} color={colors.darkGrey}>
                  Showing providers for{' '}
                  <TextView
                    type="semiBold"
                    fontSize={13}
                    color={colors.secondaryOrange}>
                    {service.name}
                  </TextView>
                </TextView>
              ) : null}
            </View>
          </BasicView>

          {loading && (
            <BasicView style={styles.loaderWrap}>
              <ActivityIndicator size={30} color={colors.secondaryOrange} />
              <TextView
                type="regular"
                fontSize={13}
                color={colors.darkGrey}
                style={styles.loaderText}>
                Loading providers...
              </TextView>
            </BasicView>
          )}

          {!loading && results.length > 0 && (
            <View style={styles.providersSection}>
              {results.map(renderProviderCard)}
            </View>
          )}

          {!loading && results.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconWrap}>
                <FontAwesome5
                  iconStyle="solid"
                  name="user-md"
                  size={24}
                  color={colors.secondaryOrange}
                />
              </View>

              <TextView type="semiBold" fontSize={16} color={colors.primaryBlue}>
                No providers found
              </TextView>

              <TextView
                type="regular"
                fontSize={13}
                color={colors.darkGrey}
                style={styles.emptyText}>
                Try changing the filter, specialty, or location to find available
                doctors near you.
              </TextView>
            </View>
          )}
        </PageContainer>
      </ScrollView>

      <FilterModal
        cancel={toggleModal}
        categories={categories}
        specialties={specialties}
        visible={isModalVisible}
        service={selectedServiceValue}
        selectSpecialty={selectSpecialty}
        selectCategory={selectCategory}
        selectService={selectService}
        selectLocation={selectLocation}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  subTitle: {
    marginTop: 6,
  },
  filterSection: {
    marginTop: 18,
  },
  filterButton: {
    backgroundColor: colors.secondaryOrange,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  filterButtonText: {
    marginLeft: 8,
  },
  resultsBanner: {
    marginTop: 14,
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E7ECF3',
  },
  resultsBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  resultsDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.secondaryOrange,
    marginRight: 8,
  },
  loaderWrap: {
    marginTop: 30,
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 10,
  },
  providersSection: {
    marginTop: 18,
    paddingBottom: 20,
  },
  providerCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E7ECF3',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primaryBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  providerTextWrap: {
    flex: 1,
  },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 6,
    backgroundColor: '#FFF4EC',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDF1F6',
    marginVertical: 14,
  },
  emptyState: {
    marginTop: 30,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E7ECF3',
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF4EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});

export default Search;