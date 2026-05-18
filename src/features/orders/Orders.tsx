import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import Databoard from '../../components/Databoard';
import {colors} from '../../utils/colors';
import {useAppDispatch, RootState} from '../../app/store';
import {getNewOrders, getOrders, getPastOrders, type Order} from './OrdersSlice';

type OrderStatusItem = {
  status: string;
};

type OrderWithStatuses = Order & {
  order_statuses?: OrderStatusItem[];
};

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
};

const Orders = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const [sheetTitle, setSheetTitle] = useState('New Orders');

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const newOrders = useSelector(
    (state: RootState) => (state.orders.newOrders ?? []) as OrderWithStatuses[],
  );
  const orders = useSelector(
    (state: RootState) => (state.orders.orders ?? []) as OrderWithStatuses[],
  );
  const pastOrders = useSelector(
    (state: RootState) => (state.orders.pastOrders ?? []) as OrderWithStatuses[],
  );
  const loading = useSelector((state: RootState) => state.orders.loading);
  const user = useSelector((state: RootState) => state.user.user);

  const businessId = user?.business?.id;
  const businessName = user?.business?.name ?? 'Business Orders';

  const loadOrdersData = useCallback(async () => {
    if (!businessId) {
      return;
    }

    await Promise.all([
      dispatch(
        getNewOrders({
          businessId,
          userType: 'business',
          orderType: 'new',
          userId: null,
        }),
      ),
      dispatch(
        getPastOrders({
          businessId,
          userType: 'business',
          orderType: 'past',
          userId: null,
        }),
      ),
      dispatch(
        getOrders({
          businessId,
          userType: 'business',
          orderType: 'active',
          userId: null,
        }),
      ),
    ]);
  }, [businessId, dispatch]);

  useEffect(() => {
    loadOrdersData();
  }, [loadOrdersData]);

  const onRefresh = useCallback(async () => {
    if (!businessId) {
      return;
    }

    try {
      setRefreshing(true);
      await loadOrdersData();
    } finally {
      setRefreshing(false);
    }
  }, [businessId, loadOrdersData]);

  const snapPoints = useMemo(() => ['35%', '78%'], []);

  const handlePresentModalPress = useCallback((title: string) => {
    setSheetTitle(title);
    bottomSheetModalRef.current?.present();
  }, []);

  const handleSheetChanges = useCallback((index: number) => {
    console.log('handleSheetChanges', index);
  }, []);

  const resolveOrderStatus = (order: OrderWithStatuses) => {
    const latestStatus =
      order.order_statuses?.[order.order_statuses.length - 1]?.status;

    return latestStatus ?? order.order_status ?? 'Unknown';
  };

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase();

    if (
      normalized.includes('accepted') ||
      normalized.includes('fulfilled') ||
      normalized.includes('delivered')
    ) {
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
      normalized.includes('cancelled') ||
      normalized.includes('failed')
    ) {
      return {
        backgroundColor: palette.dangerBg,
        color: palette.dangerText,
      };
    }

    return {
      backgroundColor: palette.lightBlue,
      color: palette.primaryBlue,
    };
  };

  const renderOrderCard = (
    order: OrderWithStatuses,
    index: number,
    source: 'active' | 'new',
  ) => {
    const statusText = resolveOrderStatus(order);
    const statusStyle = getStatusStyle(statusText);

    return (
      <TouchableOpacity
        key={String(order.id ?? `${order.order_id}-${source}-${index}`)}
        activeOpacity={0.9}
        style={styles.orderCard}
        onPress={() =>
          navigation.navigate('Order Details', {
            order,
          })
        }>
        <View style={styles.orderTopRow}>
          <View>
            <Text style={styles.orderNumber}>#{order.order_id ?? order.id}</Text>
            <Text style={styles.orderCreated}>
              Created: {order.order_created ?? 'N/A'}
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
            <Text style={styles.amountText}>Amount: {order.amount}</Text>
          </View>

          <View style={styles.actionWrap}>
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
    <BottomSheetModalProvider>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          horizontal={false}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.scrollContent}>
          <PageContainer>
            <BasicView style={styles.topSpacing}>
              <View style={styles.heroCard}>
                <View style={styles.heroTopRow}>
                  <View style={styles.heroIconWrap}>
                    <FontAwesome5
                      iconStyle="solid"
                      name="clipboard-list"
                      size={20}
                      color={palette.primaryOrange}
                    />
                  </View>

                  <View style={styles.heroTextWrap}>
                    <View style={styles.heroBadge}>
                      <View style={styles.heroBadgeDot} />
                      <Text style={styles.heroBadgeText}>Order Dashboard</Text>
                    </View>

                    <Text style={styles.heroTitle}>{businessName}</Text>
                    <Text style={styles.heroSubtitle}>
                      Track new, active, and past customer orders in one place.
                    </Text>
                  </View>
                </View>
              </View>
            </BasicView>

            <BasicView>
              <View style={styles.dashboardRow}>
                <Databoard
                  mainTitle="New orders"
                  number={newOrders.length}
                  onPress={() => handlePresentModalPress('New Orders')}
                  color={colors.primaryBlue}
                />

                <Databoard
                  mainTitle="Past orders"
                  number={pastOrders.length}
                  onPress={() =>
                    navigation.navigate('Past orders', {
                      orders: pastOrders,
                    })
                  }
                  color={colors.secondaryOrange}
                />
              </View>
            </BasicView>

            <BasicView style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.sectionTitle}>Active Orders</Text>
                  <Text style={styles.sectionSubtitle}>
                    {orders.length} active order{orders.length === 1 ? '' : 's'}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={onRefresh}
                  activeOpacity={0.8}
                  style={styles.refreshButton}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="sync-alt"
                    size={12}
                    color={palette.primaryBlue}
                  />
                  <Text style={styles.refreshText}>Refresh</Text>
                </TouchableOpacity>
              </View>

              {loading && !orders.length ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>Loading orders...</Text>
                  <Text style={styles.emptyText}>
                    Please wait while we fetch the latest orders.
                  </Text>
                </View>
              ) : orders.length ? (
                orders.map((order, index) => (
                  <View key={String(order.id ?? `active-${index}`)}>
                    {renderOrderCard(order, index, 'active')}
                    {index < orders.length - 1 ? <Divider /> : null}
                  </View>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="inbox"
                    size={24}
                    color={palette.primaryBlue}
                  />
                  <Text style={styles.emptyTitle}>No active orders</Text>
                  <Text style={styles.emptyText}>
                    New active orders will appear here when they are available.
                  </Text>
                </View>
              )}
            </BasicView>
          </PageContainer>
        </ScrollView>

        <BottomSheetModal
          ref={bottomSheetModalRef}
          index={1}
          snapPoints={snapPoints}
          onChange={handleSheetChanges}>
          <BottomSheetScrollView contentContainerStyle={styles.sheetContent}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{sheetTitle}</Text>
              <Text style={styles.sheetSubtitle}>
                {newOrders.length} new order{newOrders.length === 1 ? '' : 's'}
              </Text>
            </View>

            {newOrders.length ? (
              newOrders.map((order, index) => (
                <View key={String(order.id ?? `new-${index}`)}>
                  {renderOrderCard(order, index, 'new')}
                  {index < newOrders.length - 1 ? <Divider /> : null}
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <FontAwesome5
                  iconStyle="solid"
                  name="bell-slash"
                  size={24}
                  color={palette.primaryBlue}
                />
                <Text style={styles.emptyTitle}>No new orders</Text>
                <Text style={styles.emptyText}>
                  When customers place new orders, they will appear here.
                </Text>
              </View>
            )}
          </BottomSheetScrollView>
        </BottomSheetModal>
      </SafeAreaView>
    </BottomSheetModalProvider>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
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
  dashboardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 18,
    justifyContent: 'space-between',
  },
  sectionCard: {
    marginTop: 18,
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
  orderCard: {
    paddingVertical: 14,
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
  actionWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewText: {
    marginRight: 6,
    fontSize: 12,
    color: palette.textMuted,
    fontWeight: '600',
  },
  sheetContent: {
    paddingHorizontal: 14,
    paddingBottom: 30,
  },
  sheetHeader: {
    paddingTop: 8,
    paddingBottom: 14,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: palette.textDark,
    textAlign: 'center',
  },
  sheetSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: palette.textMuted,
    textAlign: 'center',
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
});

export default Orders;