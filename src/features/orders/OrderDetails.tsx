import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  Linking,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import RatingModal from '../consultations/modals/RatingModal';
import {useAppDispatch, RootState} from '../../app/store';
import {
  getOrders,
  getPastOrders,
  orderAction,
  postRating,
  type Order,
} from './OrdersSlice';

type OrderProductItem = {
  order_id?: string | number;
  name?: string;
  qty?: string | number;
  price?: string | number;
  [key: string]: any;
};

type OrderStatusItem = {
  time?: string;
  status: string;
};

type OrderDetailsData = Order & {
  user?: string;
  userName?: string;
  phone?: string;
  phoneNumber?: string;
  instruction?: string;
  deliveryInstruction?: string;
  delivery_instructions?: string;
  business?: string;
  business_name?: string;
  time?: string;
  day?: string;
  items?: OrderProductItem[];
  order_statuses?: OrderStatusItem[];
};

type ReviewPayload = {
  comment: string;
  rating: string | number;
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
  neutralBg: '#EEF2FF',
  neutralText: '#4338CA',
  error: '#DC2626',
};

const toSafeNumber = (value: unknown) => {
  const cleaned = String(value ?? '')
    .replace(/,/g, '')
    .trim();
  const numericValue = Number(cleaned);
  return Number.isFinite(numericValue) ? numericValue : 0;
};

const formatAmount = (value: unknown) => {
  return toSafeNumber(value).toLocaleString();
};

const firstNonEmpty = (...values: unknown[]) => {
  for (const value of values) {
    if (value === null || value === undefined) {
      continue;
    }

    const text = String(value).trim();
    if (text.length > 0) {
      return text;
    }
  }

  return '';
};

const OrderDetails = ({route}: any) => {
  const dispatch = useAppDispatch();
  const user = useSelector((state: RootState) => state.user.user);
  const loading = useSelector((state: RootState) => state.orders.loading);

  const activeOrders = useSelector(
    (state: RootState) => (state.orders.orders ?? []) as OrderDetailsData[],
  );
  const pastOrders = useSelector(
    (state: RootState) => (state.orders.pastOrders ?? []) as OrderDetailsData[],
  );

  const initialOrder = route.params.order as OrderDetailsData;

  const [message, setMessage] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<OrderDetailsData>(initialOrder);

  const orderKey = useMemo(
    () => String(initialOrder?.id ?? initialOrder?.order_id ?? ''),
    [initialOrder],
  );

  const items = useMemo(() => {
    if (Array.isArray(currentOrder?.items) && currentOrder.items.length) {
      return currentOrder.items;
    }

    if (Array.isArray(initialOrder?.items) && initialOrder.items.length) {
      return initialOrder.items;
    }

    return [];
  }, [currentOrder?.items, initialOrder?.items]);

  const timeline = useMemo(() => {
    if (
      Array.isArray(currentOrder?.order_statuses) &&
      currentOrder.order_statuses.length
    ) {
      return currentOrder.order_statuses;
    }

    if (
      Array.isArray(initialOrder?.order_statuses) &&
      initialOrder.order_statuses.length
    ) {
      return initialOrder.order_statuses;
    }

    return [];
  }, [currentOrder?.order_statuses, initialOrder?.order_statuses]);

  const customerName =
    firstNonEmpty(
      currentOrder?.user,
      currentOrder?.userName,
      initialOrder?.user,
      initialOrder?.userName,
    ) || 'Not available';

  const businessName =
    firstNonEmpty(
      currentOrder?.business,
      currentOrder?.business_name,
      initialOrder?.business,
      initialOrder?.business_name,
    ) || 'Not available';

  const customerPhone =
    firstNonEmpty(
      currentOrder?.phone,
      currentOrder?.phoneNumber,
      initialOrder?.phone,
      initialOrder?.phoneNumber,
    ) || 'Not available';

  const instructionText =
    firstNonEmpty(
      currentOrder?.instruction,
      currentOrder?.deliveryInstruction,
      currentOrder?.delivery_instructions,
      initialOrder?.instruction,
      initialOrder?.deliveryInstruction,
      initialOrder?.delivery_instructions,
    ) || 'No instructions provided';

  const scheduledTime =
    firstNonEmpty(
      currentOrder?.time,
      currentOrder?.day,
      initialOrder?.time,
      initialOrder?.day,
    ) || 'Not available';

  const itemsSubtotal = useMemo(() => {
    return items.reduce((total, item) => {
      return total + toSafeNumber(item?.price) * toSafeNumber(item?.qty);
    }, 0);
  }, [items]);

  const deliveryFee = 0;
  const backendTotal = toSafeNumber(currentOrder?.amount ?? initialOrder?.amount);
  const finalTotal = backendTotal > 0 ? backendTotal : itemsSubtotal + deliveryFee;

  const loadOrderDetails = useCallback(async () => {
    if (user?.business?.id != null) {
      await Promise.all([
        dispatch(
          getOrders({
            businessId: user.business.id,
            userType: 'business',
            orderType: 'active',
            userId: null,
          }),
        ),
        dispatch(
          getPastOrders({
            businessId: user.business.id,
            userType: 'business',
            orderType: 'past',
            userId: null,
          }),
        ),
      ]);
      return;
    }

    if (user?.id != null) {
      await Promise.all([
        dispatch(
          getOrders({
            businessId: null,
            userType: 'user',
            orderType: 'active',
            userId: user.id,
          }),
        ),
        dispatch(
          getPastOrders({
            businessId: null,
            userType: 'user',
            orderType: 'past',
            userId: user.id,
          }),
        ),
      ]);
    }
  }, [dispatch, user]);

  useFocusEffect(
    useCallback(() => {
      loadOrderDetails();
    }, [loadOrderDetails]),
  );

  useEffect(() => {
    const mergedOrders = [...activeOrders, ...pastOrders];
    const matchedOrder = mergedOrders.find(item => {
      const itemKey = String(item?.id ?? item?.order_id ?? '');
      return itemKey === orderKey;
    });

    if (matchedOrder) {
      setCurrentOrder(prev => ({
        ...prev,
        ...matchedOrder,
        user: firstNonEmpty(matchedOrder.user, prev.user),
        business: firstNonEmpty(matchedOrder.business, prev.business),
        phone: firstNonEmpty(
          matchedOrder.phone,
          matchedOrder.phoneNumber,
          prev.phone,
          prev.phoneNumber,
        ),
        instruction: firstNonEmpty(
          matchedOrder.instruction,
          matchedOrder.deliveryInstruction,
          matchedOrder.delivery_instructions,
          prev.instruction,
          prev.deliveryInstruction,
          prev.delivery_instructions,
        ),
        time: firstNonEmpty(matchedOrder.time, matchedOrder.day, prev.time, prev.day),
        items:
          Array.isArray(matchedOrder.items) && matchedOrder.items.length
            ? matchedOrder.items
            : prev.items,
        order_statuses:
          Array.isArray(matchedOrder.order_statuses) &&
          matchedOrder.order_statuses.length
            ? matchedOrder.order_statuses
            : prev.order_statuses,
      }));
    }
  }, [activeOrders, pastOrders, orderKey]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadOrderDetails();
    } finally {
      setRefreshing(false);
    }
  }, [loadOrderDetails]);

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const setDisappearMessage = (value: string) => {
    setMessage(value);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const handleReviewSubmit = ({comment, rating}: ReviewPayload) => {
    toggleModal();

    if (!currentOrder?.id) {
      setDisappearMessage('Order not found.');
      return;
    }

    dispatch(
      postRating({
        comment,
        rating: String(rating),
        order_id: String(currentOrder.id),
      }),
    )
      .unwrap()
      .then(result => {
        if (result.status) {
          setDisappearMessage('Review submitted successfully.');
          loadOrderDetails();
        } else {
          setDisappearMessage(
            result.message || 'Unable to submit review. Please try again later.',
          );
        }
      })
      .catch((error: any) => {
        console.log('postReview error =>', error);
        setDisappearMessage(
          error?.message || 'Unable to submit review. Please try again later.',
        );
      });
  };

  const handleOrderAction = (action: 'accept' | 'rejected') => {
    if (!currentOrder?.id) {
      setDisappearMessage('Order not found.');
      return;
    }

    dispatch(
      orderAction({
        order_id: Number(currentOrder.id),
        action_type: action,
      } as any),
    )
      .unwrap()
      .then(result => {
        if (result.status) {
          setDisappearMessage('Order updated successfully.');
          loadOrderDetails();
        } else {
          setDisappearMessage(
            result.message || 'Unable to process request. Please try again later.',
          );
        }
      })
      .catch((error: any) => {
        console.log('orderAction error =>', error);
        setDisappearMessage(
          error?.message || 'Unable to process request. Please try again later.',
        );
      });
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

  const statusStyle = getStatusStyle(String(currentOrder?.order_status ?? ''));
  const isBusiness = user?.business != null;
  const canAcceptOrDecline =
    isBusiness && currentOrder?.order_status === 'New order';

  const canRateOrder =
    !isBusiness &&
    ['Fulfilled', 'Delivered'].includes(
      String(currentOrder?.order_status ?? ''),
    );

  return (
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
                    name="receipt"
                    size={20}
                    color={palette.primaryOrange}
                  />
                </View>

                <View style={styles.heroTextWrap}>
                  <View style={styles.heroBadge}>
                    <View style={styles.heroBadgeDot} />
                    <Text style={styles.heroBadgeText}>Order Details</Text>
                  </View>

                  <Text style={styles.heroTitle}>
                    #{currentOrder?.order_id ?? currentOrder?.id}
                  </Text>
                  <Text style={styles.heroSubtitle}>
                    Review order information, customer details, items, and latest
                    status updates.
                  </Text>
                </View>
              </View>
            </View>
          </BasicView>

          <BasicView style={styles.statusSummaryCard}>
            <View style={styles.statusSummaryLeft}>
              <Text style={styles.statusSummaryLabel}>Current Status</Text>
              <Text style={styles.statusSummaryValue}>
                {currentOrder?.order_status ?? 'Unknown'}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                {backgroundColor: statusStyle.backgroundColor},
              ]}>
              <Text style={[styles.statusBadgeText, {color: statusStyle.color}]}>
                {currentOrder?.order_status ?? 'Unknown'}
              </Text>
            </View>
          </BasicView>

          <BasicView style={styles.infoCard}>
            <Text style={styles.cardTitle}>Customer Information</Text>

            <View style={styles.infoGrid}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Customer</Text>
                <Text style={styles.infoValue}>{customerName}</Text>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Business</Text>
                <Text style={styles.infoValue}>{businessName}</Text>
              </View>
            </View>

            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Phone Number</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                disabled={customerPhone === 'Not available'}
                onPress={() => Linking.openURL(`tel:${customerPhone}`)}>
                <Text style={styles.phoneText}>{customerPhone}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Instructions</Text>
              <Text style={styles.infoValueMultiline}>{instructionText}</Text>
            </View>

            <View style={styles.infoBlockNoMargin}>
              <Text style={styles.infoLabel}>Scheduled Time</Text>
              <Text style={styles.infoValue}>{scheduledTime}</Text>
            </View>
          </BasicView>

          <BasicView style={styles.infoCard}>
            <Text style={styles.cardTitle}>Ordered Items</Text>

            {items.length ? (
              items.map((item: OrderProductItem, index: number) => {
                const qty = toSafeNumber(item?.qty);
                const unitPrice = toSafeNumber(item?.price);
                const lineTotal = qty * unitPrice;

                return (
                  <View
                    style={styles.itemRow}
                    key={item.order_id ?? `${item.name}-${index}`}>
                    <View style={styles.itemLeft}>
                      <Text style={styles.itemName}>
                        {item.name ?? 'Unnamed item'}
                      </Text>
                      <Text style={styles.itemQty}>
                        Qty: {qty} • Unit: Tsh {formatAmount(unitPrice)}
                      </Text>
                    </View>

                    <Text style={styles.itemPrice}>
                      Tsh {formatAmount(lineTotal)}
                    </Text>
                  </View>
                );
              })
            ) : (
              <Text style={styles.emptyText}>No items found for this order.</Text>
            )}

            <Divider style={styles.dividerSpacing} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items Subtotal</Text>
              <Text style={styles.summaryValue}>
                Tsh {formatAmount(itemsSubtotal)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery</Text>
              <Text style={styles.summaryValue}>Tsh {formatAmount(deliveryFee)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.totalText}>Total</Text>
              <Text style={styles.totalPrice}>Tsh {formatAmount(finalTotal)}</Text>
            </View>
          </BasicView>

          <BasicView style={styles.infoCard}>
            <Text style={styles.cardTitle}>Order Timeline</Text>

            {timeline.length ? (
              timeline.map((statusItem, index) => (
                <View key={`${statusItem.status}-${index}`} style={styles.timelineRow}>
                  <View style={styles.timelineIndicatorWrap}>
                    <View style={styles.timelineDot} />
                    {index < timeline.length - 1 ? (
                      <View style={styles.timelineLine} />
                    ) : null}
                  </View>

                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineStatus}>{statusItem.status}</Text>
                    <Text style={styles.timelineTime}>
                      {statusItem.time ?? 'Time not available'}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No status history available.</Text>
            )}
          </BasicView>

          {canAcceptOrDecline ? (
            <BasicView style={styles.actionCard}>
              <Text style={styles.cardTitle}>Business Actions</Text>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={[styles.actionBtn, styles.acceptBtn]}
                  onPress={() => handleOrderAction('accept')}>
                  <Text style={styles.actionBtnText}>Accept</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.9}
                  style={[styles.actionBtn, styles.declineBtn]}
                  onPress={() => handleOrderAction('rejected')}>
                  <Text style={styles.actionBtnText}>Decline</Text>
                </TouchableOpacity>
              </View>
            </BasicView>
          ) : null}

          {canRateOrder ? (
            <BasicView style={styles.rateCard}>
              <Button
                onPress={toggleModal}
                backgroundColor={palette.textMuted}
                height={55}
                elevation={4}>
                <ButtonText>Rate Order</ButtonText>
              </Button>
            </BasicView>
          ) : null}

          {message ? (
            <BasicView style={styles.messageCard}>
              <Text style={styles.messageText}>{message}</Text>
            </BasicView>
          ) : null}

          {loading ? (
            <BasicView style={styles.loadingCard}>
              <Text style={styles.loadingText}>Refreshing order details...</Text>
            </BasicView>
          ) : null}
        </PageContainer>
      </ScrollView>

      <RatingModal
        cancel={toggleModal}
        confirm={handleReviewSubmit}
        visible={isModalVisible}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingBottom: 32,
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
  statusSummaryCard: {
    marginTop: 18,
    backgroundColor: palette.softOrange,
    borderWidth: 1,
    borderColor: '#FFD9BF',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusSummaryLeft: {
    flex: 1,
  },
  statusSummaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.textMuted,
    textTransform: 'uppercase',
  },
  statusSummaryValue: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '800',
    color: palette.textDark,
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
  infoCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    padding: 14,
  },
  actionCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    padding: 14,
  },
  rateCard: {
    marginTop: 18,
  },
  messageCard: {
    marginTop: 18,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    padding: 14,
  },
  loadingCard: {
    marginTop: 18,
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#D7E7FF',
    borderRadius: 16,
    padding: 14,
  },
  loadingText: {
    color: palette.primaryBlue,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: palette.textDark,
    marginBottom: 12,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoBlock: {
    marginBottom: 14,
    flex: 1,
    marginRight: 8,
  },
  infoBlockNoMargin: {
    marginBottom: 0,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.textMuted,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: palette.textDark,
  },
  infoValueMultiline: {
    fontSize: 14,
    color: palette.textDark,
    lineHeight: 21,
  },
  phoneText: {
    color: palette.primaryBlue,
    fontSize: 14,
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  itemLeft: {
    flex: 1,
    paddingRight: 12,
  },
  itemName: {
    color: palette.textDark,
    fontSize: 14,
    fontWeight: '800',
  },
  itemQty: {
    marginTop: 4,
    color: palette.textMuted,
    fontSize: 12,
  },
  itemPrice: {
    fontSize: 14,
    color: palette.primaryBlue,
    fontWeight: '700',
  },
  dividerSpacing: {
    marginTop: 8,
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  summaryLabel: {
    fontSize: 14,
    color: palette.textMuted,
  },
  summaryValue: {
    fontSize: 14,
    color: palette.textDark,
  },
  totalText: {
    fontSize: 17,
    color: palette.primaryOrange,
    fontWeight: '800',
  },
  totalPrice: {
    fontWeight: '800',
    fontSize: 17,
    color: palette.primaryBlue,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  timelineIndicatorWrap: {
    width: 24,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: palette.primaryBlue,
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#D7E7FF',
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    paddingLeft: 8,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.textDark,
  },
  timelineTime: {
    marginTop: 4,
    fontSize: 12,
    color: palette.textMuted,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  acceptBtn: {
    backgroundColor: palette.successText,
    marginRight: 8,
  },
  declineBtn: {
    backgroundColor: palette.dangerText,
    marginLeft: 8,
  },
  actionBtnText: {
    color: palette.white,
    fontSize: 14,
    fontWeight: '800',
  },
  emptyText: {
    color: palette.textMuted,
    fontSize: 13,
  },
  messageText: {
    color: palette.dangerText,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
  },
});

export default OrderDetails;