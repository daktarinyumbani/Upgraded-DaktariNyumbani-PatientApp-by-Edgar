import React, {useCallback, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  Modal,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {PageContainer} from '../../../components/PageContainer';
import {BasicView} from '../../../components/BasicView';
import {getOrders, type Order} from '../OrdersSlice';
import {useAppDispatch, RootState} from '../../../app/store';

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
  overlay: 'rgba(15, 23, 42, 0.45)',
};

const ACTIVE_STATUS_FILTERS = [
  'All',
  'New order',
  'Accepted',
  'Pending',
  'Released',
] as const;

type ActiveStatusFilter = (typeof ACTIVE_STATUS_FILTERS)[number];

const NewOrders = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const [refreshing, setRefreshing] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedStatus, setSelectedStatus] =
    useState<ActiveStatusFilter>('All');

  const user = useSelector((state: RootState) => state.user.user);
  const loading = useSelector((state: RootState) => state.orders.loading);
  const orders = useSelector(
    (state: RootState) => (state.orders.orders ?? []) as Order[],
  );

  const loadOrders = useCallback(async () => {
    if (!user?.id) {
      return;
    }

    await dispatch(
      getOrders({
        businessId: null,
        userType: 'user',

        /**
         * Active orders include:
         * New order, Accepted, Pending, Released
         */
        orderType: 'active',

        userId: user.id,
      }),
    );
  }, [dispatch, user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders]),
  );

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadOrders();
    } finally {
      setRefreshing(false);
    }
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    if (selectedStatus === 'All') {
      return orders;
    }

    return orders.filter(order => {
      return (
        String(order.order_status ?? '').toLowerCase() ===
        selectedStatus.toLowerCase()
      );
    });
  }, [orders, selectedStatus]);

  const activeCount = useMemo(() => orders.length, [orders]);
  const filteredCount = useMemo(() => filteredOrders.length, [filteredOrders]);

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase();

    if (normalized.includes('accepted')) {
      return {
        backgroundColor: palette.successBg,
        color: palette.successText,
      };
    }

    if (
      normalized.includes('pending') ||
      normalized.includes('new') ||
      normalized.includes('released')
    ) {
      return {
        backgroundColor: palette.pendingBg,
        color: palette.pendingText,
      };
    }

    if (
      normalized.includes('rejected') ||
      normalized.includes('cancelled')
    ) {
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

  const closeFilterModal = () => {
    setFilterModalVisible(false);
  };

  const applyStatusFilter = (status: ActiveStatusFilter) => {
    setSelectedStatus(status);
    setFilterModalVisible(false);
  };

  const renderFilterModal = () => {
    return (
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeFilterModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.filterModal}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Filter Orders</Text>
                <Text style={styles.modalSubtitle}>
                  Choose one active order status.
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.modalCloseButton}
                onPress={closeFilterModal}>
                <FontAwesome5
                  iconStyle="solid"
                  name="times"
                  size={14}
                  color={palette.textMuted}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.filterOptions}>
              {ACTIVE_STATUS_FILTERS.map(status => {
                const selected = selectedStatus === status;

                return (
                  <TouchableOpacity
                    key={status}
                    activeOpacity={0.85}
                    style={[
                      styles.filterOption,
                      selected ? styles.filterOptionSelected : null,
                    ]}
                    onPress={() => applyStatusFilter(status)}>
                    <Text
                      style={[
                        styles.filterOptionText,
                        selected ? styles.filterOptionTextSelected : null,
                      ]}>
                      {status}
                    </Text>

                    {selected ? (
                      <FontAwesome5
                        iconStyle="solid"
                        name="check"
                        size={12}
                        color={palette.primaryBlue}
                      />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.clearFilterButton}
              onPress={() => applyStatusFilter('All')}>
              <Text style={styles.clearFilterText}>Clear Filter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderOrderCard = ({item}: {item: Order}) => {
    const statusText = String(item.order_status ?? 'Unknown');
    const statusStyle = getStatusStyle(statusText);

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
              {statusText}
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
        {renderFilterModal()}

        <FlatList
          data={filteredOrders}
          keyExtractor={(item, index) =>
            String(item.id ?? item.order_id ?? index)
          }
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
                        name="heartbeat"
                        size={20}
                        color={palette.primaryOrange}
                      />
                    </View>

                    <View style={styles.heroTextWrap}>
                      <View style={styles.heroBadge}>
                        <View style={styles.heroBadgeDot} />
                        <Text style={styles.heroBadgeText}>My Orders</Text>
                      </View>

                      <Text style={styles.heroTitle}>Active Health Orders</Text>
                      <Text style={styles.heroSubtitle}>
                        Track your ongoing medicine and health-product orders in
                        one place.
                      </Text>
                    </View>
                  </View>
                </View>
              </BasicView>

              <BasicView style={styles.summaryCard}>
                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Active Orders</Text>
                  <Text style={styles.summaryValue}>{activeCount}</Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Showing</Text>
                  <Text style={styles.summaryValueSmall}>
                    {selectedStatus === 'All'
                      ? `${filteredCount} All`
                      : `${filteredCount} ${selectedStatus}`}
                  </Text>
                </View>
              </BasicView>

              <BasicView style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionHeaderText}>
                    <Text style={styles.sectionTitle}>Order List</Text>
                    <Text style={styles.sectionSubtitle}>
                      Filter by New order, Accepted, Pending, or Released
                    </Text>
                  </View>

                  <View style={styles.headerActions}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.filterButton}
                      onPress={() => setFilterModalVisible(true)}>
                      <FontAwesome5
                        iconStyle="solid"
                        name="filter"
                        size={12}
                        color={palette.primaryBlue}
                      />
                      <Text style={styles.filterText}>Filter</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.85}
                      style={styles.refreshButton}
                      onPress={onRefresh}>
                      <FontAwesome5
                        iconStyle="solid"
                        name="sync-alt"
                        size={12}
                        color={palette.primaryBlue}
                      />
                      <Text style={styles.refreshText}>Refresh</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.activeFilterChip}>
                  <Text style={styles.activeFilterLabel}>Current filter:</Text>
                  <Text style={styles.activeFilterValue}>{selectedStatus}</Text>
                </View>

                {loading && !filteredOrders.length ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>Loading orders...</Text>
                    <Text style={styles.emptyText}>
                      Please wait while we fetch your active orders.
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
                    <Text style={styles.emptyTitle}>No orders found</Text>
                    <Text style={styles.emptyText}>
                      No orders match the selected filter.
                    </Text>
                  </View>
                ) : null}
              </BasicView>
            </>
          }
        />
      </PageContainer>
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
  summaryValueSmall: {
    marginTop: 4,
    fontSize: 13,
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
    alignItems: 'flex-start',
  },
  sectionHeaderText: {
    flex: 1,
    paddingRight: 10,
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightBlue,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 8,
  },
  filterText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700',
    color: palette.primaryBlue,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightBlue,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  refreshText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700',
    color: palette.primaryBlue,
  },
  activeFilterChip: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  activeFilterLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.textMuted,
    marginRight: 5,
  },
  activeFilterValue: {
    fontSize: 11,
    fontWeight: '800',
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
    backgroundColor: palette.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  filterModal: {
    width: '100%',
    backgroundColor: palette.white,
    borderRadius: 22,
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.textDark,
  },
  modalSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: palette.textMuted,
  },
  modalCloseButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterOptions: {
    marginTop: 16,
  },
  filterOption: {
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterOptionSelected: {
    borderColor: palette.primaryBlue,
    backgroundColor: palette.lightBlue,
  },
  filterOptionText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.textDark,
  },
  filterOptionTextSelected: {
    color: palette.primaryBlue,
  },
  clearFilterButton: {
    marginTop: 4,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primaryOrange,
  },
  clearFilterText: {
    color: palette.white,
    fontSize: 14,
    fontWeight: '800',
  },
});

export default NewOrders;