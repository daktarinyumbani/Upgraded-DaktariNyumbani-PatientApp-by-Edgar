import React, {useCallback, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  FlatList,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {PageContainer} from '../../../components/PageContainer';
import {BasicView} from '../../../components/BasicView';
import {getPastOrders, type Order} from '../OrdersSlice';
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
};

const toSafeNumber = (value: unknown) => {
  const cleaned = String(value ?? '').replace(/,/g, '').trim();
  const numericValue = Number(cleaned);
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const formatAmount = (value: unknown) => {
  return toSafeNumber(value).toLocaleString();
};

const PastOrders = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const user = useSelector((state: RootState) => state.user.user);
  const loading = useSelector((state: RootState) => state.orders.loading);
  const orders = useSelector(
    (state: RootState) => (state.orders.pastOrders ?? []) as Order[],
  );

  const [refreshing, setRefreshing] = useState(false);

  const loadPastOrders = useCallback(async () => {
    if (!user?.id) {
      return;
    }

    await dispatch(
      getPastOrders({
        businessId: null,
        userType: 'user',
        orderType: 'past',
        userId: user.id,
      }),
    );
  }, [dispatch, user?.id]);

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

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => {
      const dateA = new Date(String(a.order_created ?? '')).getTime();
      const dateB = new Date(String(b.order_created ?? '')).getTime();
      return dateB - dateA;
    });
  }, [orders]);

  const orderCount = useMemo(() => sortedOrders.length, [sortedOrders]);

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase();

    if (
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

  const getProductsPreview = (order: Order) => {
    const items = Array.isArray(order.items) ? order.items : [];

    if (!items.length) {
      return {
        label: 'Products unavailable',
        countText: '0 items',
      };
    }

    const firstName = items[0]?.name ?? 'Product';
    const count = items.length;

    return {
      label: count > 1 ? `${firstName} + ${count - 1} more` : firstName,
      countText: `${count} item${count > 1 ? 's' : ''}`,
    };
  };

  const renderOrderCard = ({item}: {item: Order}) => {
    const statusText = String(item.order_status ?? 'Unknown');
    const statusStyle = getStatusStyle(statusText);
    const productPreview = getProductsPreview(item);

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
          <View style={styles.orderTopLeft}>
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

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <FontAwesome5
              iconStyle="solid"
              name="pills"
              size={11}
              color={palette.primaryBlue}
            />
            <Text style={styles.metaChipText}>{productPreview.countText}</Text>
          </View>

          {item.business ? (
            <View style={styles.metaChip}>
              <FontAwesome5
                iconStyle="solid"
                name="store"
                size={11}
                color={palette.primaryBlue}
              />
              <Text style={styles.metaChipText}>{item.business}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.productPreviewBox}>
          <Text style={styles.productPreviewLabel}>Products</Text>
          <Text style={styles.productPreviewText}>{productPreview.label}</Text>
        </View>

        <View style={styles.orderBottomRow}>
          <View style={styles.amountWrap}>
            <FontAwesome5
              iconStyle="solid"
              name="money-bill-wave"
              size={12}
              color={palette.primaryBlue}
            />
            <Text style={styles.amountText}>
              Amount: Tsh {formatAmount(item.amount)}
            </Text>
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
          data={sortedOrders}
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
                        <Text style={styles.heroBadgeText}>Past Orders</Text>
                      </View>

                      <Text style={styles.heroTitle}>Order History</Text>
                      <Text style={styles.heroSubtitle}>
                        Review your completed, cancelled, and delivered health
                        orders with product summaries and quick access.
                      </Text>
                    </View>
                  </View>
                </View>
              </BasicView>

              <BasicView style={styles.summaryCard}>
                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Total History</Text>
                  <Text style={styles.summaryValue}>{orderCount}</Text>
                </View>

                <View style={styles.summaryDivider} />

                <View style={styles.summaryBlock}>
                  <Text style={styles.summaryLabel}>Sync</Text>
                  <Text style={styles.summaryValueSmall}>
                    {refreshing ? 'Refreshing...' : 'Up to date'}
                  </Text>
                </View>
              </BasicView>

              <BasicView style={styles.sectionCard}>
                <View style={styles.sectionHeader}>
                  <View>
                    <Text style={styles.sectionTitle}>Past Orders</Text>
                    <Text style={styles.sectionSubtitle}>
                      Pulled from the API whenever this screen opens
                    </Text>
                  </View>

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

                {loading && !sortedOrders.length ? (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyTitle}>Loading past orders...</Text>
                    <Text style={styles.emptyText}>
                      Please wait while we fetch your order history.
                    </Text>
                  </View>
                ) : null}

                {!loading && !sortedOrders.length ? (
                  <View style={styles.emptyState}>
                    <FontAwesome5
                      iconStyle="solid"
                      name="inbox"
                      size={24}
                      color={palette.primaryBlue}
                    />
                    <Text style={styles.emptyTitle}>No past orders found</Text>
                    <Text style={styles.emptyText}>
                      Your completed and previous health orders will appear here.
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
  orderTopLeft: {
    flex: 1,
    paddingRight: 12,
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
  metaRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightBlue,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  metaChipText: {
    marginLeft: 6,
    fontSize: 11,
    fontWeight: '700',
    color: palette.primaryBlue,
  },
  productPreviewBox: {
    marginTop: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    padding: 12,
  },
  productPreviewLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.textMuted,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  productPreviewText: {
    fontSize: 13,
    fontWeight: '700',
    color: palette.textDark,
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
});

export default PastOrders;