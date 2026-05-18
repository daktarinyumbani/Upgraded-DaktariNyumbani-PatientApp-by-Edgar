import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {useAppDispatch, RootState} from '../../app/store';
import {useSelector} from 'react-redux';
import {getProducts} from '../products/ProductSlice';
import {getOrders} from '../orders/OrdersSlice';

type Props = {
  navigation: any;
};

type SheetTitle = 'Orders' | 'Products' | '';

type OrderItem = {
  id: string | number;
  order_id?: string | number;
  amount?: string | number;
  order_created?: string;
  order_status?: string;
};

type ProductItem = {
  product_id: number;
  available_qty?: number;
  product?: string;
  [key: string]: any;
};

const palette = {
  primary: '#1D4ED8',
  primaryDark: '#163EAA',
  primarySoft: '#EAF2FF',
  orange: '#F97316',
  orangeSoft: '#FFF1E8',
  green: '#16A34A',
  greenSoft: '#EAFBF1',
  red: '#DC2626',
  redSoft: '#FFF1F2',
  amber: '#D97706',
  amberSoft: '#FFF7ED',
  purple: '#7C3AED',
  purpleSoft: '#F3E8FF',
  background: '#F7FAFF',
  card: '#FFFFFF',
  text: '#102A43',
  muted: '#6B7A90',
  border: '#E6EDF7',
  softBorder: '#EEF4FC',
  white: '#FFFFFF',
};

const BusinessCharts = ({navigation}: Props) => {
  const dispatch = useAppDispatch();

  const [refreshing, setRefreshing] = useState(false);
  const [sheetTitle, setSheetTitle] = useState<SheetTitle>('');
  const [initialLoading, setInitialLoading] = useState(true);

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const products = useSelector(
    (state: RootState): ProductItem[] => state.products?.products ?? [],
  );

  const orders = useSelector(
    (state: RootState): OrderItem[] => state.orders?.orders ?? [],
  );

  const user = useSelector((state: RootState) => state.user?.user);
  const businessId = user?.business?.id;
  const businessName = user?.business?.name || 'Business Dashboard';

  const loadDashboard = useCallback(async () => {
    if (!businessId) {
      setInitialLoading(false);
      return;
    }

    try {
      await Promise.all([
        dispatch(
          getOrders({
            businessId,
            userType: 'business',
            orderType: 'active',
            userId: null,
          }),
        ),
        dispatch(getProducts({businessId})),
      ]);
    } finally {
      setInitialLoading(false);
    }
  }, [businessId, dispatch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const onRefresh = useCallback(async () => {
    if (!businessId) {
      return;
    }

    try {
      setRefreshing(true);
      await loadDashboard();
    } finally {
      setRefreshing(false);
    }
  }, [businessId, loadDashboard]);

  const snapPoints = useMemo(() => ['45%', '82%'], []);

  const summary = useMemo(() => {
    const lowStockProducts = products.filter(
      item => Number(item.available_qty ?? 0) <= 5,
    ).length;

    const totalOrderValue = orders.reduce((sum, order) => {
      const amount = Number(order.amount ?? 0);
      return sum + (Number.isNaN(amount) ? 0 : amount);
    }, 0);

    return {
      ordersCount: orders.length,
      productsCount: products.length,
      lowStockProducts,
      totalOrderValue,
    };
  }, [orders, products]);

  const handlePresentModalPress = useCallback((title: SheetTitle) => {
    setSheetTitle(title);
    bottomSheetModalRef.current?.present();
  }, []);

  const formatCurrency = (value: number) => {
    return `TZS ${value.toLocaleString()}`;
  };

  const formatDate = (value?: string) => {
    if (!value) {
      return 'Not available';
    }

    return value;
  };

  const getStatusTone = (status?: string) => {
    const normalizedStatus = status?.toLowerCase() || '';

    if (
      normalizedStatus.includes('completed') ||
      normalizedStatus.includes('delivered') ||
      normalizedStatus.includes('paid')
    ) {
      return {
        container: styles.successBadge,
        text: styles.successBadgeText,
      };
    }

    if (
      normalizedStatus.includes('cancel') ||
      normalizedStatus.includes('failed') ||
      normalizedStatus.includes('rejected')
    ) {
      return {
        container: styles.dangerBadge,
        text: styles.dangerBadgeText,
      };
    }

    if (
      normalizedStatus.includes('pending') ||
      normalizedStatus.includes('processing')
    ) {
      return {
        container: styles.warningBadge,
        text: styles.warningBadgeText,
      };
    }

    return {
      container: styles.infoBadge,
      text: styles.infoBadgeText,
    };
  };

  const getStockMeta = (qty?: number) => {
    const availableQty = Number(qty ?? 0);

    if (availableQty <= 0) {
      return {
        label: 'Out of stock',
        badge: styles.dangerBadge,
        text: styles.dangerBadgeText,
      };
    }

    if (availableQty <= 5) {
      return {
        label: 'Low stock',
        badge: styles.warningBadge,
        text: styles.warningBadgeText,
      };
    }

    return {
      label: 'Available',
      badge: styles.successBadge,
      text: styles.successBadgeText,
    };
  };

  const renderMetricCard = ({
    title,
    value,
    subtitle,
    icon,
    tone,
    onPress,
  }: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: string;
    tone: 'blue' | 'orange' | 'green' | 'purple';
    onPress?: () => void;
  }) => {
    const toneStyle =
      tone === 'orange'
        ? styles.orangeTone
        : tone === 'green'
          ? styles.greenTone
          : tone === 'purple'
            ? styles.purpleTone
            : styles.blueTone;

    const iconStyle =
      tone === 'orange'
        ? styles.orangeIcon
        : tone === 'green'
          ? styles.greenIcon
          : tone === 'purple'
            ? styles.purpleIcon
            : styles.blueIcon;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        disabled={!onPress}
        style={[styles.metricCard, toneStyle]}>
        <View style={styles.metricTop}>
          <View style={[styles.metricIconWrap, iconStyle]}>
            <Icon name={icon as any} size={20} color={palette.white} />
          </View>

          {onPress ? (
            <View style={styles.metricArrow}>
              <Icon name="chevron-right" size={18} color={palette.muted} />
            </View>
          ) : null}
        </View>

        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricTitle}>{title}</Text>
        <Text style={styles.metricSubtitle}>{subtitle}</Text>
      </TouchableOpacity>
    );
  };

  const renderOrderItem = (order: OrderItem) => {
    const tone = getStatusTone(order.order_status);

    return (
      <TouchableOpacity
        key={String(order.id)}
        activeOpacity={0.88}
        style={styles.sheetCard}
        onPress={() =>
          navigation.navigate('Order Details', {
            order,
          })
        }>
        <View style={styles.sheetCardHeader}>
          <View style={styles.sheetIconWrap}>
            <Icon name="shopping-bag" size={18} color={palette.primary} />
          </View>

          <View style={styles.sheetInfo}>
            <Text style={styles.sheetTitleText}>Order #{order.order_id}</Text>
            <Text style={styles.sheetSubText}>
              Created: {formatDate(order.order_created)}
            </Text>
          </View>

          <Icon name="chevron-right" size={20} color={palette.muted} />
        </View>

        <View style={styles.sheetCardFooter}>
          <Text style={styles.amountText}>Amount: {order.amount ?? 0}</Text>

          <View style={[styles.badge, tone.container]}>
            <Text style={[styles.badgeText, tone.text]}>
              {order.order_status || 'Pending'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProductItem = (product: ProductItem) => {
    const stock = getStockMeta(product.available_qty);

    return (
      <View key={String(product.product_id)} style={styles.sheetCard}>
        <View style={styles.sheetCardHeader}>
          <View style={[styles.sheetIconWrap, styles.productIconWrap]}>
            <Icon name="package" size={18} color={palette.orange} />
          </View>

          <View style={styles.sheetInfo}>
            <Text style={styles.sheetTitleText}>
              {product.product || 'Unnamed product'}
            </Text>
            <Text style={styles.sheetSubText}>
              Available quantity: {product.available_qty ?? 0}
            </Text>
          </View>
        </View>

        <View style={styles.sheetCardFooter}>
          <Text style={styles.amountText}>Product ID: {product.product_id}</Text>

          <View style={[styles.badge, stock.badge]}>
            <Text style={[styles.badgeText, stock.text]}>{stock.label}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = (title: string, subtitle: string, icon: string) => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconWrap}>
        <Icon name={icon as any} size={24} color={palette.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  );

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingState}>
          <View style={styles.loadingIconWrap}>
            <ActivityIndicator color={palette.primary} />
          </View>
          <Text style={styles.loadingTitle}>Loading dashboard</Text>
          <Text style={styles.loadingSubtitle}>
            Please wait while we prepare your business overview.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <BottomSheetModalProvider>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }>
          <View style={styles.headerCard}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerEyebrow}>Health Business Panel</Text>
                <Text style={styles.headerTitle}>{businessName}</Text>
              </View>

              <View style={styles.headerIcon}>
                <Icon name="activity" size={24} color={palette.white} />
              </View>
            </View>

            <Text style={styles.headerSubtitle}>
              Monitor orders, products, stock levels, and service activity from
              one clean dashboard.
            </Text>

            <View style={styles.headerStatusRow}>
              <View style={styles.liveDot} />
              <Text style={styles.headerStatusText}>Dashboard active</Text>
            </View>
          </View>

          {!businessId ? (
            <View style={styles.warningCard}>
              <View style={styles.warningIcon}>
                <Icon name="alert-triangle" size={20} color={palette.orange} />
              </View>
              <View style={styles.warningInfo}>
                <Text style={styles.warningTitle}>Business profile missing</Text>
                <Text style={styles.warningText}>
                  We could not find a business profile for this account. Please
                  complete business setup before managing orders and products.
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today’s Overview</Text>
            <Text style={styles.sectionSubtitle}>
              Pull down to refresh latest information
            </Text>
          </View>

          <View style={styles.metricGrid}>
            {renderMetricCard({
              title: 'Active Orders',
              value: summary.ordersCount,
              subtitle: 'Tap to review orders',
              icon: 'shopping-cart',
              tone: 'blue',
              onPress: () => handlePresentModalPress('Orders'),
            })}

            {renderMetricCard({
              title: 'Products',
              value: summary.productsCount,
              subtitle: 'Tap to view inventory',
              icon: 'box',
              tone: 'orange',
              onPress: () => handlePresentModalPress('Products'),
            })}

            {renderMetricCard({
              title: 'Low Stock',
              value: summary.lowStockProducts,
              subtitle: 'Products needing attention',
              icon: 'alert-circle',
              tone: 'purple',
              onPress: () => handlePresentModalPress('Products'),
            })}

            {renderMetricCard({
              title: 'Order Value',
              value: formatCurrency(summary.totalOrderValue),
              subtitle: 'Current active orders',
              icon: 'credit-card',
              tone: 'green',
            })}
          </View>

          <View style={styles.quickPanel}>
            <View style={styles.quickPanelHeader}>
              <View>
                <Text style={styles.quickPanelTitle}>Quick Actions</Text>
                <Text style={styles.quickPanelSubtitle}>
                  Manage common business tasks
                </Text>
              </View>
            </View>

            <View style={styles.quickActionRow}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.quickAction}
                onPress={() => handlePresentModalPress('Orders')}>
                <View style={styles.quickActionIcon}>
                  <Icon name="clipboard" size={19} color={palette.primary} />
                </View>
                <Text style={styles.quickActionText}>Review Orders</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.quickAction}
                onPress={() => handlePresentModalPress('Products')}>
                <View style={[styles.quickActionIcon, styles.orangeSoftIcon]}>
                  <Icon name="archive" size={19} color={palette.orange} />
                </View>
                <Text style={styles.quickActionText}>Check Stock</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.previewSection}>
            <View style={styles.previewHeader}>
              <View>
                <Text style={styles.sectionTitle}>Recent Orders</Text>
                <Text style={styles.sectionSubtitle}>
                  Latest active order activity
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => handlePresentModalPress('Orders')}
                style={styles.viewAllButton}>
                <Text style={styles.viewAllText}>View all</Text>
              </TouchableOpacity>
            </View>

            {orders.length === 0
              ? renderEmptyState(
                  'No active orders',
                  'New customer orders will appear here once available.',
                  'shopping-bag',
                )
              : orders.slice(0, 3).map(renderOrderItem)}
          </View>
        </ScrollView>

        <BottomSheetModal
          ref={bottomSheetModalRef}
          index={1}
          snapPoints={snapPoints}
          enablePanDownToClose
          backgroundStyle={styles.sheetBackground}
          handleIndicatorStyle={styles.sheetHandle}>
          <BottomSheetScrollView
            contentContainerStyle={styles.sheetContent}
            showsVerticalScrollIndicator={false}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetMainTitle}>{sheetTitle}</Text>
                <Text style={styles.sheetMainSubtitle}>
                  {sheetTitle === 'Orders'
                    ? 'Manage and review current customer orders'
                    : 'Review inventory and product stock levels'}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => bottomSheetModalRef.current?.dismiss()}
                style={styles.closeButton}>
                <Icon name="x" size={18} color={palette.text} />
              </TouchableOpacity>
            </View>

            {sheetTitle === 'Orders' ? (
              orders.length === 0 ? (
                renderEmptyState(
                  'No orders found',
                  'There are no active orders at the moment.',
                  'shopping-cart',
                )
              ) : (
                orders.map(renderOrderItem)
              )
            ) : sheetTitle === 'Products' ? (
              products.length === 0 ? (
                renderEmptyState(
                  'No products found',
                  'Your products will appear here after they are added.',
                  'box',
                )
              ) : (
                products.map(renderProductItem)
              )
            ) : null}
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
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 34,
  },
  headerCard: {
    backgroundColor: palette.primary,
    borderRadius: 28,
    padding: 22,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 8},
    elevation: 6,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerEyebrow: {
    color: '#BFDBFE',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  headerTitle: {
    color: palette.white,
    fontSize: 24,
    fontWeight: '900',
    maxWidth: 240,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSubtitle: {
    marginTop: 14,
    color: '#E0ECFF',
    fontSize: 13,
    lineHeight: 20,
  },
  headerStatusRow: {
    marginTop: 18,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },
  headerStatusText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '800',
  },
  warningCard: {
    marginTop: 16,
    backgroundColor: palette.orangeSoft,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FED7AA',
    flexDirection: 'row',
  },
  warningIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  warningInfo: {
    flex: 1,
  },
  warningTitle: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  warningText: {
    marginTop: 5,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  sectionHeader: {
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '900',
  },
  sectionSubtitle: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    backgroundColor: palette.card,
    borderRadius: 22,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 2,
  },
  blueTone: {
    backgroundColor: palette.card,
  },
  orangeTone: {
    backgroundColor: palette.card,
  },
  greenTone: {
    backgroundColor: palette.card,
  },
  purpleTone: {
    backgroundColor: palette.card,
  },
  metricTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blueIcon: {
    backgroundColor: palette.primary,
  },
  orangeIcon: {
    backgroundColor: palette.orange,
  },
  greenIcon: {
    backgroundColor: palette.green,
  },
  purpleIcon: {
    backgroundColor: palette.purple,
  },
  metricArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: palette.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    marginTop: 14,
    color: palette.text,
    fontSize: 22,
    fontWeight: '900',
  },
  metricTitle: {
    marginTop: 3,
    color: palette.text,
    fontSize: 13,
    fontWeight: '800',
  },
  metricSubtitle: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  quickPanel: {
    marginTop: 8,
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.softBorder,
  },
  quickPanelHeader: {
    marginBottom: 14,
  },
  quickPanelTitle: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '900',
  },
  quickPanelSubtitle: {
    color: palette.muted,
    fontSize: 12,
    marginTop: 4,
  },
  quickActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    width: '48%',
    backgroundColor: palette.background,
    borderRadius: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: palette.border,
  },
  quickActionIcon: {
    width: 38,
    height: 38,
    borderRadius: 16,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  orangeSoftIcon: {
    backgroundColor: palette.orangeSoft,
  },
  quickActionText: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '800',
  },
  previewSection: {
    marginTop: 20,
  },
  previewHeader: {
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  viewAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: palette.primarySoft,
    borderRadius: 16,
  },
  viewAllText: {
    color: palette.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  sheetBackground: {
    backgroundColor: palette.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  sheetHandle: {
    width: 44,
    backgroundColor: '#CBD5E1',
  },
  sheetContent: {
    paddingHorizontal: 18,
    paddingBottom: 30,
  },
  sheetHeader: {
    marginBottom: 16,
    paddingTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sheetMainTitle: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '900',
  },
  sheetMainSubtitle: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
    maxWidth: 260,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: palette.border,
  },
  sheetCard: {
    backgroundColor: palette.card,
    borderRadius: 20,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
    elevation: 1,
  },
  sheetCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sheetIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 17,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  productIconWrap: {
    backgroundColor: palette.orangeSoft,
  },
  sheetInfo: {
    flex: 1,
  },
  sheetTitleText: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  sheetSubText: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
  },
  sheetCardFooter: {
    marginTop: 14,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: palette.softBorder,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountText: {
    color: palette.text,
    fontSize: 13,
    fontWeight: '800',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '900',
  },
  successBadge: {
    backgroundColor: palette.greenSoft,
  },
  successBadgeText: {
    color: palette.green,
  },
  dangerBadge: {
    backgroundColor: palette.redSoft,
  },
  dangerBadgeText: {
    color: palette.red,
  },
  warningBadge: {
    backgroundColor: palette.amberSoft,
  },
  warningBadgeText: {
    color: palette.amber,
  },
  infoBadge: {
    backgroundColor: palette.primarySoft,
  },
  infoBadgeText: {
    color: palette.primary,
  },
  emptyState: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.softBorder,
  },
  emptyIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
  },
  emptySubtitle: {
    marginTop: 6,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  loadingState: {
    flex: 1,
    backgroundColor: palette.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  loadingIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  loadingTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '900',
  },
  loadingSubtitle: {
    marginTop: 6,
    color: palette.muted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default BusinessCharts;