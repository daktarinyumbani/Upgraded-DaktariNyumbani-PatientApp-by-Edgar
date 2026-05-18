import React, {useCallback, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  Modal,
  Pressable,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import {getPastOrders, type Order} from './OrdersSlice';
import {useAppDispatch, RootState} from '../../app/store';

type SortOption = 'latest' | 'oldest' | 'highest' | 'lowest';

const palette = {
  background: '#F6FAFF',
  white: '#FFFFFF',
  primaryBlue: '#1D4ED8',
  lightBlue: '#EAF2FF',
  primaryOrange: '#F97316',
  softOrange: '#FFF4EC',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  successBg: '#ECFDF5',
  successText: '#10B981',
  pendingBg: '#FEF3C7',
  pendingText: '#D97706',
  dangerBg: '#FEE2E2',
  dangerText: '#DC2626',
  neutralBg: '#EEF2FF',
  neutralText: '#4338CA',
};

const PastOrders = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const [refreshing, setRefreshing] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('latest');

  const orders = useSelector(
    (state: RootState) => (state.orders.pastOrders ?? []) as Order[],
  );
  const loading = useSelector((state: RootState) => state.orders.loading);
  const user = useSelector((state: RootState) => state.user.user);

  const businessId = user?.business?.id;
  const businessName = user?.business?.name ?? 'Past Orders';

  const loadPastOrders = useCallback(async () => {
    if (!businessId) {
      return;
    }

    await dispatch(
      getPastOrders({
        businessId,
        userType: 'business',
        orderType: 'past',
        userId: null,
      }),
    );
  }, [businessId, dispatch]);

  useFocusEffect(
    useCallback(() => {
      loadPastOrders();
    }, [loadPastOrders]),
  );

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadPastOrders();
    } finally {
      setRefreshing(false);
    }
  }, [loadPastOrders]);

  const availableStatuses = useMemo(() => {
    const statuses = Array.from(
      new Set(
        orders
          .map(order => String(order.order_status ?? '').trim())
          .filter(Boolean),
      ),
    );
    return ['all', ...statuses];
  }, [orders]);

  const parseAmount = (value: unknown) => {
    const cleaned = String(value ?? '0').replace(/,/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  };

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (selectedStatus !== 'all') {
      result = result.filter(
        order =>
          String(order.order_status ?? '').toLowerCase() ===
          selectedStatus.toLowerCase(),
      );
    }

    result.sort((a, b) => {
      if (sortBy === 'highest') {
        return parseAmount(b.amount) - parseAmount(a.amount);
      }

      if (sortBy === 'lowest') {
        return parseAmount(a.amount) - parseAmount(b.amount);
      }

      const dateA = new Date(String(a.order_created ?? '')).getTime();
      const dateB = new Date(String(b.order_created ?? '')).getTime();

      if (sortBy === 'oldest') {
        return dateA - dateB;
      }

      return dateB - dateA;
    });

    return result;
  }, [orders, selectedStatus, sortBy]);

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase();

    if (normalized.includes('fulfilled') || normalized.includes('delivered')) {
      return {
        backgroundColor: palette.successBg,
        color: palette.successText,
      };
    }

    if (normalized.includes('pending') || normalized.includes('released')) {
      return {
        backgroundColor: palette.pendingBg,
        color: palette.pendingText,
      };
    }

    if (normalized.includes('rejected') || normalized.includes('cancelled')) {
      return {
        backgroundColor: palette.dangerBg,
        color: palette.dangerText,
      };
    }

    return {
      backgroundColor: palette.neutralBg,
      color: palette.neutralText,
    };
  };

  const renderOrderCard = ({item}: {item: Order}) => {
    const statusStyle = getStatusStyle(String(item.order_status ?? 'Unknown'));

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.orderCard}
        onPress={() =>
          navigation.navigate('Order Details', {
            order: item,
          })
        }>
        <View style={styles.orderTopRow}>
          <View>
            <Text style={styles.orderNumber}>#{item.order_id ?? item.id}</Text>
            <Text style={styles.orderCreated}>
              Created: {item.order_created ?? 'N/A'}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {backgroundColor: statusStyle.backgroundColor},
            ]}>
            <Text style={[styles.statusBadgeText, {color: statusStyle.color}]}>
              {item.order_status}
            </Text>
          </View>
        </View>

        <View style={styles.orderBottomRow}>
          <View style={styles.amountWrap}>
            <FontAwesome5
              iconStyle="solid"
              name="money-bill-wave"
              size={12}
              color={palette.primaryBlue}
            />
            <Text style={styles.amountText}>Amount: {item.amount}</Text>
          </View>

          <View style={styles.viewWrap}>
            <Text style={styles.viewText}>View details</Text>
            <FontAwesome5
              iconStyle="solid"
              name="chevron-right"
              size={12}
              color={palette.textMuted}
            />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <FlatList
          data={filteredOrders}
          keyExtractor={(item, index) => String(item.id ?? item.order_id ?? index)}
          renderItem={renderOrderCard}
          ItemSeparatorComponent={() => <Divider />}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <>
              <BasicView style={styles.topSpacing}>
                <View style={styles.heroCard}>
                  <View style={styles.heroTopRow}>
                    <View style={styles.heroIconWrap}>
                      <FontAwesome5
                        iconStyle="solid"
                        name="history"
                        size={20}
                        color={palette.primaryOrange}
                      />
                    </View>

                    <View style={styles.heroTextWrap}>
                      <View style={styles.heroBadge}>
                        <View style={styles.heroBadgeDot} />
                        <Text style={styles.heroBadgeText}>Order Archive</Text>
                      </View>

                      <Text style={styles.heroTitle}>{businessName}</Text>
                      <Text style={styles.heroSubtitle}>
                        Review completed, cancelled, and rejected orders with
                        quick filters and refresh support.
                      </Text>
                    </View>
                  </View>
                </View>
              </BasicView>

              <BasicView style={styles.summaryCard}>
                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Past Orders</Text>
                  <Text style={styles.summaryValue}>{orders.length}</Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Showing</Text>
                  <Text style={styles.summaryValue}>{filteredOrders.length}</Text>
                </View>
              </BasicView>

              <BasicView style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <View>
                    <Text style={styles.sectionTitle}>Past Orders</Text>
                    <Text style={styles.sectionSubtitle}>
                      Fetched directly from the API each time this screen opens
                    </Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={styles.filterButton}
                    onPress={() => setFilterVisible(true)}>
                    <FontAwesome5
                      iconStyle="solid"
                      name="sliders-h"
                      size={12}
                      color={palette.primaryBlue}
                    />
                    <Text style={styles.filterButtonText}>Filter</Text>
                  </TouchableOpacity>
                </View>

                {loading && !orders.length ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>Loading past orders...</Text>
                    <Text style={styles.emptyText}>
                      Please wait while we fetch your order history.
                    </Text>
                  </View>
                ) : null}

                {!loading && !filteredOrders.length ? (
                  <View style={styles.emptyState}>
                    <FontAwesome5
                      iconStyle="solid"
                      name="inbox"
                      size={24}
                      color={palette.primaryBlue}
                    />
                    <Text style={styles.emptyTitle}>No past orders found</Text>
                    <Text style={styles.emptyText}>
                      Try changing the filter, or pull down to refresh.
                    </Text>
                  </View>
                ) : null}
              </BasicView>
            </>
          }
        />
      </PageContainer>

      <Modal
        visible={filterVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterVisible(false)}>
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setFilterVisible(false)}>
          <Pressable style={styles.modalCard}>
            <Text style={styles.modalTitle}>Filter Orders</Text>

            <Text style={styles.modalSectionTitle}>Status</Text>
            <View style={styles.filterGroup}>
              {availableStatuses.map(status => {
                const active = selectedStatus === status;

                return (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}
                    onPress={() => setSelectedStatus(status)}>
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}>
                      {status === 'all' ? 'All' : status}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalSectionTitle}>Sort</Text>
            <View style={styles.filterGroup}>
              {[
                {label: 'Latest', value: 'latest'},
                {label: 'Oldest', value: 'oldest'},
                {label: 'Highest Amount', value: 'highest'},
                {label: 'Lowest Amount', value: 'lowest'},
              ].map(option => {
                const active = sortBy === option.value;

                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}
                    onPress={() => setSortBy(option.value as SortOption)}>
                    <Text
                      style={[
                        styles.filterChipText,
                        active && styles.filterChipTextActive,
                      ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={() => {
                  setSelectedStatus('all');
                  setSortBy('latest');
                }}>
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.applyButton}
                onPress={() => setFilterVisible(false)}>
                <Text style={styles.applyButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  listContent: {
    paddingBottom: 30,
  },
  topSpacing: {
    marginTop: 18,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: palette.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  heroTextWrap: {
    flex: 1,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4EC',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  heroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  heroBadgeText: {
    color: palette.primaryOrange,
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: palette.white,
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
    color: '#DCE8FF',
  },
  summaryCard: {
    marginTop: 18,
    backgroundColor: palette.softOrange,
    borderWidth: 1,
    borderColor: '#FFD9BF',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryBlock: {
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#FFD9BF',
    marginHorizontal: 12,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.textMuted,
    textTransform: 'uppercase',
  },
  summaryValue: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '800',
    color: palette.textDark,
  },
  sectionCard: {
    marginTop: 18,
    marginBottom: 8,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 20,
    padding: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.textDark,
  },
  sectionSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: palette.textMuted,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightBlue,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  filterButtonText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700',
    color: palette.primaryBlue,
  },
  orderCard: {
    backgroundColor: palette.white,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 6,
    marginTop: 6,
    marginBottom: 6,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderNumber: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.textDark,
  },
  orderCreated: {
    marginTop: 4,
    fontSize: 12,
    color: palette.textMuted,
  },
  statusBadge: {
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  orderBottomRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountText: {
    marginLeft: 6,
    fontSize: 13,
    color: palette.textDark,
    fontWeight: '600',
  },
  viewWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewText: {
    marginRight: 6,
    fontSize: 12,
    color: palette.textMuted,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 14,
  },
  emptyTitle: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '800',
    color: palette.textDark,
  },
  emptyText: {
    marginTop: 6,
    fontSize: 12,
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: palette.white,
    borderRadius: 22,
    padding: 18,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.textDark,
    marginBottom: 16,
  },
  modalSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: palette.textDark,
    marginBottom: 10,
    marginTop: 6,
  },
  filterGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  filterChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  filterChipActive: {
    backgroundColor: palette.primaryBlue,
    borderColor: palette.primaryBlue,
  },
  filterChipText: {
    color: palette.textDark,
    fontSize: 12,
    fontWeight: '700',
  },
  filterChipTextActive: {
    color: palette.white,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  resetButton: {
    flex: 1,
    marginRight: 8,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    color: palette.textDark,
    fontSize: 13,
    fontWeight: '700',
  },
  applyButton: {
    flex: 1,
    marginLeft: 8,
    backgroundColor: palette.primaryOrange,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    color: palette.white,
    fontSize: 13,
    fontWeight: '700',
  },
});

export default PastOrders;