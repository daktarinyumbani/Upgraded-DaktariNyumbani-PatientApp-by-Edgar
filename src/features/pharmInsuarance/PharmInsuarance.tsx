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
import PharmModal, {
  CategoryItem as ModalCategoryItem,
  SpecialtyItem as ModalSpecialtyItem,
} from './modals/PharmModal';
import {RootState, useAppDispatch} from '../../app/store';
import {searchNearby, Business} from './pharmSlice';

type Location = {
  lat: number;
  lng: number;
};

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

const palette = {
  background: '#F6FAFF',
  white: '#FFFFFF',
  primaryBlue: '#1D4ED8',
  deepBlue: '#163EAA',
  lightBlue: '#EAF2FF',
  softBlue: '#F4F8FF',
  primaryOrange: '#F97316',
  softOrange: '#FFF4EC',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  divider: '#EDF1F6',
  successBg: '#ECFDF5',
  successText: '#10B981',
};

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
  const [location, setLocation] = useState<Location | undefined>(undefined);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (error) {
      console.warn('[PharmInsuarance] Error fetching businesses:', error);
    }
  }, [error]);

  useEffect(() => {
    if (!specialty?.name || !location?.lat || !location?.lng) {
      setHasSearched(false);
      return;
    }

    setHasSearched(true);

    const timeout = setTimeout(() => {
      dispatch(
        searchNearby({
          latitude: String(location.lat),
          longitude: String(location.lng),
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
      setSpecialties(item.specialties ?? []);

      if (item.name === 'Pharmacy/Med facilities') {
        return;
      }

      setSpecialty({name: item.name});
      toggleModal();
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

  const selectLocation = useCallback((selectedLocation?: Location) => {
    setLocation(selectedLocation);
  }, []);

  const resultCountText = useMemo(() => {
    if (!specialty?.name || !location) {
      return 'Choose category and location to search nearby';
    }

    if (!businesses?.length) {
      return 'No places found yet';
    }

    return `${businesses.length} result${businesses.length > 1 ? 's' : ''} found`;
  }, [businesses, specialty, location]);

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
            <TextView type="semiBold" fontSize={18} color={palette.white}>
              {getInitials(item.name)}
            </TextView>
          </View>

          <View style={styles.cardTextWrap}>
            <TextView type="semiBold" fontSize={16} color={palette.primaryBlue}>
              {item.name}
            </TextView>

            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <FontAwesome5
                  iconStyle="solid"
                  name={getBusinessIcon(item.business_type)}
                  size={11}
                  color={palette.primaryOrange}
                />
                <TextView
                  type="semiBold"
                  fontSize={11}
                  color={palette.primaryOrange}
                  style={styles.badgeText}>
                  {getBusinessLabel(item.business_type)}
                </TextView>
              </View>
            </View>
          </View>

          <View style={styles.chevronWrap}>
            <FontAwesome5
              iconStyle="solid"
              name="chevron-right"
              size={13}
              color={palette.textMuted}
            />
          </View>
        </View>

        <View style={styles.cardDivider} />

        <TextView type="regular" fontSize={13} color={palette.textMuted}>
          Tap to view details and available services.
        </TextView>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <BasicView style={styles.topSpacing}>
          <View style={styles.heroCard}>
            <View style={styles.heroBadge}>
              <View style={styles.heroBadgeDot} />
              <TextView
                type="semiBold"
                fontSize={12}
                color={palette.primaryOrange}>
                Health Services Finder
              </TextView>
            </View>

            <TextView type="semiBold" color={palette.white} fontSize={24}>
              Pharmacy / Insurance / Dialysis
            </TextView>

            <TextView
              type="regular"
              color="#DCE8FF"
              fontSize={13}
              style={styles.subTitle}>
              Find nearby medical businesses and service providers quickly and
              easily.
            </TextView>
          </View>

          <BasicView style={styles.filterSection}>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={toggleModal}
              activeOpacity={0.88}>
              <FontAwesome5
                iconStyle="solid"
                name="sliders-h"
                color={palette.white}
                size={14}
              />
              <TextView
                type="semiBold"
                fontSize={15}
                color={palette.white}
                style={styles.filterButtonText}>
                Filter Categories
              </TextView>
            </TouchableOpacity>

            <View style={styles.resultsBanner}>
              <View style={styles.resultsBannerRow}>
                <View style={styles.resultsDot} />
                <TextView
                  type="semiBold"
                  fontSize={13}
                  color={palette.primaryBlue}>
                  {resultCountText}
                </TextView>
              </View>

              {!specialty?.name || !location ? (
                <TextView type="regular" fontSize={13} color={palette.textMuted}>
                  Select a category and choose a location before searching.
                </TextView>
              ) : (
                <View style={styles.selectionWrap}>
                  <TextView type="regular" fontSize={13} color={palette.textMuted}>
                    Showing results for
                  </TextView>

                  <View style={styles.selectionBadge}>
                    <TextView
                      type="semiBold"
                      fontSize={12}
                      color={palette.primaryOrange}>
                      {specialty.name}
                    </TextView>
                  </View>
                </View>
              )}
            </View>

            {loading && (
              <View style={styles.loaderWrap}>
                <View style={styles.loaderCard}>
                  <ActivityIndicator size={30} color={palette.primaryOrange} />
                  <TextView
                    type="regular"
                    fontSize={13}
                    color={palette.textMuted}
                    style={styles.loaderText}>
                    Loading nearby results...
                  </TextView>
                </View>
              </View>
            )}

            {!loading && businesses.length > 0 && (
              <View style={styles.listSection}>
                <FlatList
                  data={businesses}
                  renderItem={renderListItem}
                  keyExtractor={item => item.id.toString()}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.listContent}
                  keyboardShouldPersistTaps="handled"
                />
              </View>
            )}

            {!loading && hasSearched && businesses.length === 0 && (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconWrap}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="capsules"
                    size={24}
                    color={palette.primaryOrange}
                  />
                </View>

                <TextView type="semiBold" fontSize={16} color={palette.primaryBlue}>
                  No results found
                </TextView>

                <TextView
                  type="regular"
                  fontSize={13}
                  color={palette.textMuted}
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
    backgroundColor: palette.background,
  },
  topSpacing: {
    marginTop: 18,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    paddingVertical: 22,
    paddingHorizontal: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.softOrange,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 14,
  },
  heroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  subTitle: {
    marginTop: 8,
    lineHeight: 20,
  },
  filterSection: {
    marginTop: 20,
  },
  filterButton: {
    backgroundColor: palette.primaryOrange,
    borderRadius: 14,
    paddingVertical: 15,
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
    backgroundColor: palette.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: palette.border,
  },
  resultsBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultsDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  selectionWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  selectionBadge: {
    marginLeft: 8,
    backgroundColor: palette.softOrange,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  loaderWrap: {
    marginTop: 24,
  },
  loaderCard: {
    backgroundColor: palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  loaderText: {
    marginTop: 10,
  },
  listSection: {
    marginTop: 16,
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#D7E7FF',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  listContent: {
    paddingBottom: 16,
  },
  card: {
    backgroundColor: palette.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: palette.border,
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
    backgroundColor: palette.primaryBlue,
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
    backgroundColor: palette.softOrange,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  badgeText: {
    marginLeft: 6,
  },
  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDivider: {
    height: 1,
    backgroundColor: palette.divider,
    marginVertical: 14,
  },
  emptyState: {
    marginTop: 24,
    backgroundColor: palette.white,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  emptyIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: palette.softOrange,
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