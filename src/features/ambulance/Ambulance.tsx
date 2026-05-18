import React, {useEffect, useState, useCallback, useMemo} from 'react';
import {
  SafeAreaView,
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import {ActivityIndicator, RadioButton} from 'react-native-paper';
import {useSelector} from 'react-redux';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {useAppDispatch} from '../../app/store';
import type {RootState} from '../../app/store';
import {
  searchAmbulanceNearby,
  type Ambulance,
} from './ambulanceSlice';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import GooglePlacesInput from '../../components/GooglePlacesInput';
import {RowView} from '../../components/Views';
import {RadioButtonItem} from '../../components/RadioButtonItem';

import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';

interface Location {
  lat: number;
  lng: number;
  label?: string;
}

interface AmbulanceHeaderProps {
  type: string;
  loading: boolean;
  ambulanceCount: number;
  hasSearched: boolean;
  onSelectType: (value: string) => void;
  onSelectLocation: (location: Location | undefined) => void;
}

function AmbulanceHeader({
  type,
  loading,
  ambulanceCount,
  hasSearched,
  onSelectType,
  onSelectLocation,
}: AmbulanceHeaderProps) {
  const resultText = useMemo(() => {
    if (!hasSearched) {
      return 'Choose ambulance type and location to search nearby';
    }

    if (ambulanceCount === 0) {
      return 'No ambulance found yet';
    }

    return `${ambulanceCount} ambulance${ambulanceCount > 1 ? 's' : ''} found`;
  }, [ambulanceCount, hasSearched]);

  return (
    <>
      <BasicView style={globalStyles.marginTop20}>
        <TextView type="semiBold" color={colors.primaryBlue} fontSize={30}>
          Ambulance
        </TextView>
        <TextView
          type="regular"
          color={colors.darkGrey}
          fontSize={14}
          style={styles.subTitle}>
          Search nearby emergency transport services
        </TextView>
      </BasicView>

      <BasicView style={styles.selectorSection}>
        <View style={styles.typeCard}>
          <TextView type="semiBold" fontSize={15} color={colors.primaryBlue}>
            Select Ambulance Type
          </TextView>

          <RowView style={styles.radioRow}>
            <RadioButtonItem>
              <RadioButton.Item
                label="Vehicle"
                value="car"
                color={colors.secondaryOrange}
                position="leading"
                status={type === 'car' ? 'checked' : 'unchecked'}
                onPress={() => onSelectType('car')}
              />
            </RadioButtonItem>

            <RadioButtonItem>
              <RadioButton.Item
                label="Air Ambulance"
                value="air"
                color={colors.secondaryOrange}
                position="leading"
                status={type === 'air' ? 'checked' : 'unchecked'}
                onPress={() => onSelectType('air')}
              />
            </RadioButtonItem>
          </RowView>
        </View>
      </BasicView>

      <BasicView style={styles.locationSection}>
        <TextView
          type="semiBold"
          fontSize={15}
          color={colors.primaryBlue}
          style={styles.locationLabel}>
          Enter Location
        </TextView>

        <GooglePlacesInput
          placeholder="What's your location?"
          setLocation={onSelectLocation}
        />
      </BasicView>

      <View style={styles.resultsBanner}>
        <View style={styles.resultsBannerRow}>
          <View style={styles.resultsDot} />
          <TextView type="semiBold" fontSize={13} color={colors.primaryBlue}>
            {resultText}
          </TextView>
        </View>

        {!loading && hasSearched && ambulanceCount === 0 && (
          <TextView type="regular" fontSize={13} color={colors.darkGrey}>
            Couldn't find an ambulance in the selected area
          </TextView>
        )}

        {!loading && hasSearched && ambulanceCount > 0 && (
          <TextView type="regular" fontSize={13} color={colors.darkGrey}>
            Showing available ambulance services around your area
          </TextView>
        )}
      </View>

      {loading && (
        <BasicView style={styles.loaderWrap}>
          <ActivityIndicator size={30} color={colors.secondaryOrange} />
          <TextView
            type="regular"
            fontSize={13}
            color={colors.darkGrey}
            style={styles.loaderText}>
            Searching ambulances...
          </TextView>
        </BasicView>
      )}
    </>
  );
}

export default function Ambulance({navigation}: any) {
  const dispatch = useAppDispatch();

  const ambulances = useSelector(
    (state: RootState) => state.ambulance.ambulances,
  );

  const loading = useSelector((state: RootState) => state.ambulance.loading);

  const error = useSelector((state: RootState) => state.ambulance.error);

  const [type, setType] = useState<string>('');
  const [location, setLocation] = useState<Location | undefined>(undefined);
  const [hasSearched, setHasSearched] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadAmbulances = useCallback(async () => {
    if (!type || !location?.lat || !location?.lng) {
      setHasSearched(false);
      return;
    }

    setHasSearched(true);

    await dispatch(
      searchAmbulanceNearby({
        latitude: location.lat,
        longitude: location.lng,
        type,
      }),
    );
  }, [dispatch, type, location]);

  useEffect(() => {
    loadAmbulances();
  }, [loadAmbulances]);

  const onRefresh = useCallback(async () => {
    if (!type || !location?.lat || !location?.lng) {
      return;
    }

    try {
      setRefreshing(true);
      await loadAmbulances();
    } finally {
      setRefreshing(false);
    }
  }, [loadAmbulances, type, location]);

  const selectLocation = useCallback((loc: Location | undefined) => {
    setLocation(loc);
  }, []);

  const getInitials = (name?: string) => {
    if (!name) {
      return 'AM';
    }

    const parts = name.trim().split(' ').filter(Boolean);
    const first = parts[0]?.charAt(0)?.toUpperCase() ?? '';
    const second = parts[1]?.charAt(0)?.toUpperCase() ?? '';

    return `${first}${second}` || 'AM';
  };

  const getTypeLabel = (value?: string) => {
    if (value === 'air') {
      return 'Air Ambulance';
    }

    return 'Vehicle Ambulance';
  };

  const getTypeIcon = (value?: string) => {
    if (value === 'air') {
      return 'helicopter';
    }

    return 'ambulance';
  };

  const renderListItem = useCallback(
    ({item}: {item: Ambulance}) => {
      const name = item.company_name ?? 'Unknown Ambulance';
      const bio =
        item.bio?.trim() ||
        'Emergency response service available in your selected area.';

      return (
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.card}
          onPress={() =>
            navigation.navigate('AmbulanceStack', {
              screen: 'ViewAmbulance',
              params: {id: item.id},
            })
          }>
          <View style={styles.cardTopRow}>
            <View style={styles.avatarCircle}>
              <TextView type="semiBold" fontSize={18} color={colors.white}>
                {getInitials(name)}
              </TextView>
            </View>

            <View style={styles.cardTextWrap}>
              <TextView type="semiBold" fontSize={16} color={colors.primaryBlue}>
                {name}
              </TextView>

              <View style={styles.badgeRow}>
                <View style={styles.badge}>
                  <FontAwesome5
                    iconStyle="solid"
                    name={getTypeIcon(item.type)}
                    size={11}
                    color={colors.secondaryOrange}
                  />
                  <TextView
                    type="semiBold"
                    fontSize={11}
                    color={colors.secondaryOrange}
                    style={styles.badgeText}>
                    {getTypeLabel(item.type)}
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
            {bio}
          </TextView>
        </TouchableOpacity>
      );
    },
    [navigation],
  );

  return (
    <SafeAreaView style={styles.root}>
      <PageContainer style={styles.container}>
        <FlatList<Ambulance>
          data={ambulances}
          keyExtractor={item => String(item.id)}
          renderItem={renderListItem}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListHeaderComponent={
            <AmbulanceHeader
              type={type}
              loading={loading}
              ambulanceCount={ambulances.length}
              hasSearched={hasSearched}
              onSelectType={setType}
              onSelectLocation={selectLocation}
            />
          }
          ListEmptyComponent={
            !loading && hasSearched ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIconWrap}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="ambulance"
                    size={24}
                    color={colors.secondaryOrange}
                  />
                </View>

                <TextView type="semiBold" fontSize={16} color={colors.primaryBlue}>
                  No ambulance found
                </TextView>

                <TextView
                  type="regular"
                  fontSize={13}
                  color={colors.darkGrey}
                  style={styles.emptyText}>
                  Try changing the ambulance type or selecting a different
                  location.
                </TextView>
              </View>
            ) : null
          }
          ListFooterComponent={
            !loading && error ? (
              <BasicView style={styles.errorWrap}>
                <TextView align="center" fontSize={12} color={colors.dangerRed}>
                  {error}
                </TextView>
              </BasicView>
            ) : null
          }
          extraData={ambulances}
        />
      </PageContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 40,
    flexGrow: 1,
  },
  subTitle: {
    marginTop: 6,
  },
  selectorSection: {
    marginTop: 18,
  },
  typeCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E7ECF3',
  },
  radioRow: {
    marginTop: 8,
    justifyContent: 'space-between',
  },
  locationSection: {
    marginTop: 18,
  },
  locationLabel: {
    marginBottom: 10,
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
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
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
  errorWrap: {
    marginTop: 20,
  },
});