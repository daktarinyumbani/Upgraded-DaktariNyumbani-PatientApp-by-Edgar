import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ToastAndroid,
} from 'react-native';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {useSelector} from 'react-redux';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import OrderSummary from '../../components/OrderSummary';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {RootState, useAppDispatch} from '../../app/store';
import {placeOrder, type PlaceOrderDTO} from '../orders/OrdersSlice';
import {clear} from '../../../cart/cartSlice';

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
  error: '#DC2626',
};

type PaymentData = {
  userName?: string;
  phoneNumber?: string;
  deliveryAddress?: string;
  deliveryMethod?: 'office' | 'user' | string;

  /**
   * Correct key from DeliveryInfo / backend / database.
   */
  delivery_instruction?: string;

  /**
   * Old fallback keys, kept only to prevent breaking older navigation data.
   */
  deliveryInstruction?: string;
  delivery_instructions?: string;

  day?: string | Date;
  user_id?: string | number;
};

type CartItem = {
  id?: string | number;
  product_id?: string | number;
  business_id?: string | number;
  product?: string;
  quantity?: number;
  selling_price?: number | string;
  price?: number | string;
  business?: string;
  images?: Array<{
    img_url?: string;
  }>;
};

type BackendOrderItem = {
  product_id: number;
  business_id: string | number;
  selling_price: number;
  quantity: number;
};

const toSafeNumber = (value: unknown, fallback = 0): number => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const PaymentScreen = ({route, navigation}: any) => {
  const dispatch = useAppDispatch();

  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const routeData = route?.params?.data;

  const data = useMemo<PaymentData>(() => {
    return routeData ?? {};
  }, [routeData]);

  const {user} = useSelector((state: RootState) => state.user);
  const cartState = useSelector((state: RootState) => state.cart as unknown);

  const cart: CartItem[] = Array.isArray(cartState)
    ? cartState
    : Array.isArray((cartState as {items?: CartItem[]})?.items)
    ? ((cartState as {items?: CartItem[]}).items ?? [])
    : Array.isArray((cartState as {cart?: CartItem[]})?.cart)
    ? ((cartState as {cart?: CartItem[]}).cart ?? [])
    : [];

  const deliveryInstruction = useMemo(() => {
    return (
      data.delivery_instruction ??
      data.deliveryInstruction ??
      data.delivery_instructions ??
      ''
    );
  }, [
    data.delivery_instruction,
    data.deliveryInstruction,
    data.delivery_instructions,
  ]);

  const deliveryMethodLabel = useMemo(() => {
    return data.deliveryMethod === 'office'
      ? 'Delivery to address'
      : 'Pick up from seller';
  }, [data.deliveryMethod]);

  const formattedDate = (value: unknown) => {
    const date = value ? new Date(value as string) : new Date();

    if (Number.isNaN(date.getTime())) {
      return 'Not available';
    }

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const formattedTime = (value: unknown) => {
    const date = value ? new Date(value as string) : new Date();

    if (Number.isNaN(date.getTime())) {
      return 'Not available';
    }

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const setDisappearMessage = (value: string) => {
    setMessage(value);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const normalizeOrders = (): BackendOrderItem[] => {
    return cart
      .map(item => ({
        product_id: toSafeNumber(item.product_id ?? item.id, 0),
        business_id: item.business_id ?? '',
        selling_price: toSafeNumber(item.selling_price ?? item.price, 0),
        quantity: toSafeNumber(item.quantity, 0),
      }))
      .filter(
        item =>
          item.product_id > 0 &&
          item.quantity > 0 &&
          String(item.business_id).trim().length > 0,
      );
  };

  const buildOrderPayload = (): PlaceOrderDTO => {
    const deliveryAddress = data.deliveryAddress ?? '';
    const phoneNumber = data.phoneNumber ?? '';
    const deliveryMethod = data.deliveryMethod ?? '';

    const day =
      typeof data.day === 'string'
        ? data.day
        : data.day instanceof Date
        ? data.day.toISOString()
        : new Date().toISOString();

    return {
      user_id: Number(user?.id),
      orders: normalizeOrders(),
      deliveryAddress,
      phoneNumber,
      deliveryMethod,

      /**
       * IMPORTANT:
       * This is the correct key that OrdersSlice sends to Laravel.
       */
      delivery_instruction: deliveryInstruction,

      day,
    };
  };

  const placeOrderFunc = () => {
    Alert.alert(
      'Confirm Order',
      'If you press confirm, we will submit your order for processing.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: async () => {
            if (!user?.id) {
              setDisappearMessage('User not found. Please log in again.');
              return;
            }

            if (!cart.length) {
              setDisappearMessage('Your cart is empty.');
              return;
            }

            if (!deliveryInstruction.trim()) {
              setDisappearMessage(
                'Delivery instruction is missing. Please go back and add it.',
              );
              return;
            }

            const payload = buildOrderPayload();

            if (!payload.orders.length) {
              setDisappearMessage(
                'Order items are incomplete. Please re-add the products and try again.',
              );
              return;
            }

            console.log(
              'placeOrder payload =>',
              JSON.stringify(payload, null, 2),
            );

            try {
              setIsSubmitting(true);

              const result = await dispatch(placeOrder(payload)).unwrap();

              console.log('placeOrder result =>', result);

              if (result?.status) {
                dispatch(clear());
                navigation.popToTop();

                ToastAndroid.show(
                  'Order created successfully!',
                  ToastAndroid.SHORT,
                );

                return;
              }

              setDisappearMessage(
                result?.message ||
                  result?.error ||
                  result?.exception ||
                  'Order request was rejected by the server.',
              );
            } catch (error: any) {
              console.log('placeOrder error =>', error);

              const errorMessage =
                error?.message ||
                error?.error ||
                error?.payload?.message ||
                error?.payload?.error ||
                'Unable to process request. Please try again later.';

              setDisappearMessage(errorMessage);
            } finally {
              setIsSubmitting(false);
            }
          },
        },
      ],
    );
  };

  const totalItems = cart.reduce(
    (sum, item) => sum + toSafeNumber(item.quantity, 0),
    0,
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <PageContainer>
          <BasicView style={styles.topSpacing}>
            <View style={styles.heroCard}>
              <View style={styles.heroTopRow}>
                <View style={styles.heroIconCircle}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="credit-card"
                    size={20}
                    color={palette.primaryOrange}
                  />
                </View>

                <View style={styles.heroTextWrap}>
                  <View style={styles.heroBadge}>
                    <View style={styles.heroBadgeDot} />
                    <Text style={styles.heroBadgeText}>Order Confirmation</Text>
                  </View>

                  <Text style={styles.heroTitle}>Review Before Payment</Text>

                  <Text style={styles.heroSubtitle}>
                    Confirm your contact details, delivery plan, and preferred
                    schedule before placing your health order.
                  </Text>
                </View>
              </View>
            </View>
          </BasicView>

          <BasicView style={styles.summaryCard}>
            <OrderSummary />
          </BasicView>

          <BasicView style={styles.quickStatsCard}>
            <View style={styles.quickStat}>
              <Text style={styles.quickStatLabel}>Items</Text>
              <Text style={styles.quickStatValue}>{totalItems}</Text>
            </View>

            <View style={styles.quickStatDivider} />

            <View style={styles.quickStat}>
              <Text style={styles.quickStatLabel}>Method</Text>
              <Text style={styles.quickStatValueSmall}>
                {deliveryMethodLabel}
              </Text>
            </View>
          </BasicView>

          <BasicView style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Contact Information</Text>

              <View style={styles.okBadge}>
                <FontAwesome5
                  iconStyle="solid"
                  name="check"
                  size={10}
                  color={palette.successText}
                />
                <Text style={styles.okBadgeText}>Verified</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name</Text>
              <Text style={styles.infoValue}>
                {data.userName || 'Not available'}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>
                {data.phoneNumber || 'Not available'}
              </Text>
            </View>
          </BasicView>

          <BasicView style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Delivery Details</Text>

              <View style={styles.methodChip}>
                <FontAwesome5
                  iconStyle="solid"
                  name="shipping-fast"
                  size={10}
                  color={palette.primaryBlue}
                />
                <Text style={styles.methodChipText}>{deliveryMethodLabel}</Text>
              </View>
            </View>

            <View style={styles.infoRowBlock}>
              <Text style={styles.infoLabel}>Address</Text>
              <Text style={styles.infoValueMultiline}>
                {data.deliveryMethod === 'office'
                  ? data.deliveryAddress || 'No address provided'
                  : 'Customer will pick up from seller'}
              </Text>
            </View>

            <View style={styles.infoRowBlock}>
              <Text style={styles.infoLabel}>Instructions</Text>
              <Text style={styles.infoValueMultiline}>
                {deliveryInstruction || 'No instructions provided'}
              </Text>
            </View>
          </BasicView>

          <BasicView style={styles.infoCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Scheduled Time</Text>

              <TouchableOpacity
                style={styles.changeButton}
                onPress={() => navigation.navigate('DeliveryInfo')}>
                <Text style={styles.changeButtonText}>Change</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dateInfoRow}>
              <View style={styles.dateInfoChip}>
                <FontAwesome5
                  iconStyle="solid"
                  name="calendar-day"
                  size={12}
                  color={palette.primaryBlue}
                />
                <Text style={styles.dateInfoText}>
                  {formattedDate(data.day)}
                </Text>
              </View>

              <View style={styles.dateInfoChip}>
                <FontAwesome5
                  iconStyle="solid"
                  name="clock"
                  size={12}
                  color={palette.primaryBlue}
                />
                <Text style={styles.dateInfoText}>
                  {formattedTime(data.day)}
                </Text>
              </View>
            </View>
          </BasicView>

          {message ? (
            <BasicView style={styles.errorCard}>
              <Text style={styles.errorText}>{message}</Text>
            </BasicView>
          ) : null}

          <BasicView>
            <View style={styles.buttonWrapper}>
              <Button loading={isSubmitting} onPress={placeOrderFunc}>
                <ButtonText>
                  {isSubmitting ? 'Submitting Order...' : 'Place Order'}
                </ButtonText>
              </Button>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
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
  heroIconCircle: {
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
  },
  quickStatsCard: {
    marginTop: 18,
    backgroundColor: palette.softOrange,
    borderWidth: 1,
    borderColor: '#FFD9BF',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickStat: {
    flex: 1,
  },
  quickStatDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#FFD9BF',
    marginHorizontal: 12,
  },
  quickStatLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: palette.textMuted,
    textTransform: 'uppercase',
  },
  quickStatValue: {
    marginTop: 4,
    fontSize: 18,
    fontWeight: '800',
    color: palette.textDark,
  },
  quickStatValueSmall: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '800',
    color: palette.textDark,
  },
  infoCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.textDark,
  },
  okBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.successBg,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  okBadgeText: {
    marginLeft: 5,
    fontSize: 10,
    fontWeight: '700',
    color: palette.successText,
  },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightBlue,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  methodChipText: {
    marginLeft: 5,
    fontSize: 10,
    fontWeight: '700',
    color: palette.primaryBlue,
  },
  infoRow: {
    marginTop: 14,
  },
  infoRowBlock: {
    marginTop: 14,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.textMuted,
    marginBottom: 6,
  },
  infoValue: {
    fontSize: 14,
    color: palette.textDark,
    fontWeight: '600',
  },
  infoValueMultiline: {
    fontSize: 14,
    color: palette.textDark,
    lineHeight: 21,
  },
  dateInfoRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dateInfoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightBlue,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginRight: 10,
    marginTop: 8,
  },
  dateInfoText: {
    marginLeft: 6,
    color: palette.primaryBlue,
    fontSize: 12,
    fontWeight: '700',
  },
  changeButton: {
    backgroundColor: palette.primaryOrange,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  changeButtonText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '700',
  },
  errorCard: {
    marginTop: 18,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 16,
    padding: 14,
  },
  errorText: {
    color: palette.error,
    fontSize: 13,
  },
  buttonWrapper: {
    marginVertical: 24,
  },
});

export default PaymentScreen;