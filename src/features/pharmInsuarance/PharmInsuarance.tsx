import React, {useEffect, useState, useCallback, useMemo} from 'react';
import {
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  View,
} from 'react-native';
import {useSelector} from 'react-redux';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {BasicView} from '../../components/BasicView';
import {PageContainer} from '../../components/PageContainer';
import TextView from '../../components/TextView';
import {globalStyles} from '../../style/global';
import {colors} from '../../utils/colors';
import PharmModal, {
  CategoryItem as ModalCategoryItem,
  SpecialtyItem as ModalSpecialtyItem,
} from './modals/PharmModal';
import {RootState, useAppDispatch} from '../../app/store';
import {searchNearby, Business} from './pharmSlice';

const DEFAULT_LOCATION = {lat: -6.7924, lng: 39.2083};

const categories: ModalCategoryItem[] = [
  {
    key: '1',
    name: 'Pharmacy/Med facilities',
    icon: 'capsules',
    specialties: [
      {id: 1, name: 'Wholesaler', icon: 'clinic-medical'},
      {id: 2, name: 'Retailer', icon: 'capsules'},
    ],
    options: {screen: 'pharmacy'},
  },
  {
    key: '2',
    name: 'Insurance',
    icon: 'home',
    specialties: [],
  },
  {
    key: '3',
    name: 'Dialysis',
    icon: 'hospital-user',
    specialties: [],
  },
];

const PharmInsuarance = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const {loading, businesses, error} = useSelector(
    (state: RootState) => state.pharmInsurance,
  );

  const [isModalVisible, setModalVisible] = useState(false);
  const [specialty, setSpecialty] = useState<
    {name: string} | ModalSpecialtyItem | null
  >(null);
  const [specialties, setSpecialties] = useState<ModalSpecialtyItem[]>([]);
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [results, setResults] = useState<Business[]>([]);

  useEffect(() => {
    setResults(businesses ?? []);
  }, [businesses]);

  useEffect(() => {
    if (error) {
      console.warn('[PharmInsuarance] Error fetching businesses:', error);
    }
  }, [error]);

  useEffect(() => {
    if (!specialty?.name) {
      return;
    }

    const lat = location?.lat ?? DEFAULT_LOCATION.lat;
    const lng = location?.lng ?? DEFAULT_LOCATION.lng;

    const timeout = setTimeout(() => {
      dispatch(
        searchNearby({
          latitude: String(lat),
          longitude: String(lng),
          business_type: specialty.name.toLowerCase(),
        }),
      );
    }, 300);

    return () => clearTimeout(timeout);
  }, [specialty, location, dispatch]);

  const toggleModal = useCallback(() => {
    setModalVisible(prev => !prev);
  }, []);

  const selectCategory = useCallback(
    (item: ModalCategoryItem) => {
      if (item.name === 'Pharmacy/Med facilities') {
        setSpecialties(item.specialties ?? []);
      } else {
        setSpecialty({name: item.name});
        toggleModal();
      }
    },
    [toggleModal],
  );

  const selectSpecialty = useCallback(
    (item: ModalSpecialtyItem) => {
      setSpecialty(item);
      toggleModal();
    },
    [toggleModal],
  );

  const selectLocation = useCallback(
    (selectedLocation: typeof DEFAULT_LOCATION) => {
      setLocation(selectedLocation);
    },
    [],
  );

  const resultCountText = useMemo(() => {
    if (!results?.length) {
      return 'No places found yet';
    }
    return `${results.length} result${results.length > 1 ? 's' : ''} found`;
  }, [results]);

  const getBusinessIcon = (type?: string) => {
    const businessType = type?.toLowerCase() ?? '';

    if (businessType === 'wholesaler') {
      return 'clinic-medical';
    }

    if (businessType === 'retailer') {
      return 'capsules';
    }

    if (businessType === 'insurance') {
      return 'shield-alt';
    }

    if (businessType === 'dialysis') {
      return 'hospital-user';
    }

    return 'store';
  };

  const getBusinessLabel = (type?: string) => {
    const businessType = type?.toLowerCase() ?? '';

    if (businessType === 'wholesaler') {
      return 'Wholesaler';
    }

    if (businessType === 'retailer') {
      return 'Retail Pharmacy';
    }

    if (businessType === 'insurance') {
      return 'Insurance';
    }

    if (businessType === 'dialysis') {
      return 'Dialysis';
    }

    return 'Medical Service';
  };

  const getInitials = (name?: string) => {
    if (!name) {
      return 'PH';
    }

    const parts = name.trim().split(' ').filter(Boolean);
    const first = parts[0]?.charAt(0)?.toUpperCase() ?? '';
    const second = parts[1]?.charAt(0)?.toUpperCase() ?? '';

    return `${first}${second}` || 'PH';
  };

  const renderListItem = ({item}: {item: Business}) => {
    const navigateTo: Record<string, string> = {
      wholesaler: 'PharmShop',
      retailer: 'PharmShop',
      insurance: 'Insurance',
      dialysis: 'Dialysis',
    };

    const businessType = item.business_type?.toLowerCase() || '';
    const screen = navigateTo[businessType] || 'PharmShop';

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.card}
        onPress={() => navigation.navigate(screen, {shop: item})}>
        <View style={styles.cardTopRow}>
          <View style={styles.avatarCircle}>
            <TextView type="semiBold" fontSize={18} color={colors.white}>
              {getInitials(item.name)}
            </TextView>
          </View>

          <View style={styles.cardTextWrap}>
            <TextView type="semiBold" fontSize={16} color={colors.primaryBlue}>
              {item.name}
            </TextView>

            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <FontAwesome5
                  iconStyle="solid"
                  name={getBusinessIcon(item.business_type)}
                  size={11}
                  color={colors.secondaryOrange}
                />
                <TextView
                  type="semiBold"
                  fontSize={11}
                  color={colors.secondaryOrange}
                  style={styles.badgeText}>
                  {getBusinessLabel(item.business_type)}
                </TextView>
              </View>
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
          Tap to view details and available services.
        </TextView>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <BasicView style={globalStyles.marginTop30}>
          <TextView type="semiBold" color={colors.primaryBlue} fontSize={24}>
            Pharmacy / Insurance / Dialysis
          </TextView>

          <TextView
            type="regular"
            color={colors.darkGrey}
            fontSize={14}
            style={styles.subTitle}>
            Find nearby medical businesses and service providers
          </TextView>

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
                Filter Categories
              </TextView>
            </TouchableOpacity>

            <View style={styles.resultsBanner}>
              <View style={styles.resultsBannerRow}>
                <View style={styles.resultsDot} />
                <TextView type="semiBold" fontSize={13} color={colors.primaryBlue}>
                  {resultCountText}
                </TextView>
              </View>

              {specialty?.name ? (
                <TextView type="regular" fontSize={13} color={colors.darkGrey}>
                  Showing results for{' '}
                  <TextView
                    type="semiBold"
                    fontSize={13}
                    color={colors.secondaryOrange}>
                    {specialty.name}
                  </TextView>
                </TextView>
              ) : (
                <TextView type="regular" fontSize={13} color={colors.darkGrey}>
                  Choose a category to search nearby businesses
                </TextView>
              )}
            </View>

            {loading && (
              <View style={styles.loaderWrap}>
                <ActivityIndicator size={30} color={colors.secondaryOrange} />
                <TextView
                  type="regular"
                  fontSize={13}
                  color={colors.darkGrey}
                  style={styles.loaderText}>
                  Loading results...
                </TextView>
              </View>
            )}

            {!loading && results.length > 0 && (
              <FlatList
                data={results}
                renderItem={renderListItem}
                keyExtractor={item => item.id.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
              />
            )}

            {!loading && results.length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconWrap}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="capsules"
                    size={24}
                    color={colors.secondaryOrange}
                  />
                </View>

                <TextView type="semiBold" fontSize={16} color={colors.primaryBlue}>
                  No results found
                </TextView>

                <TextView
                  type="regular"
                  fontSize={13}
                  color={colors.darkGrey}
                  style={styles.emptyText}>
                  Try changing the category or location to see available nearby
                  businesses.
                </TextView>
              </View>
            )}
          </BasicView>

          <PharmModal
            cancel={toggleModal}
            categories={categories}
            specialties={specialties}
            visible={isModalVisible}
            selectSpecialty={selectSpecialty}
            selectCategory={selectCategory}
            selectLocation={selectLocation}
          />
        </BasicView>
      </PageContainer>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  subTitle: {
    marginTop: 6,
  },
  filterSection: {
    marginTop: 20,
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
  listContent: {
    paddingTop: 18,
    paddingBottom: 20,
  },
  card: {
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
  cardTextWrap: {
    flex: 1,
  },
  badgeRow: {
    marginTop: 6,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4EC',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  badgeText: {
    marginLeft: 6,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDF1F6',
    marginVertical: 14,
  },
  emptyState: {
    marginTop: 24,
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

export default PharmInsuarance;