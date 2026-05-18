import React, {useCallback,useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSelector} from 'react-redux';
import {Feather as Icon} from '@react-native-vector-icons/feather';
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';

// import FloatBtn from '../../components/FloatBtn';
import {RootState, useAppDispatch} from '../../app/store';
import {getMostRequested, getOutOfStocks, getProducts} from './ProductSlice';

type ProductItem = {
  id?: string | number;
  product_id?: string | number;
  product?: string;
  generic_name?: string;
  available_qty?: string | number;
  [key: string]: any;
};

type SheetTitle = 'Most requested products' | 'Out of stock products' | '';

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

const Products = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const [modalData, setModalData] = useState<ProductItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [sheetTitle, setSheetTitle] = useState<SheetTitle>('');
  const [initialLoading, setInitialLoading] = useState(true);

  const {products, mostRequestedProducts, outOfStocks} = useSelector(
    (state: RootState) => state.products,
  );

  const {user} = useSelector((state: RootState) => state.user);

  const businessId = user?.business?.id;
  const businessName = user?.business?.name || 'Product Inventory';

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const snapPoints = useMemo(() => ['45%', '82%'], []);

  const allProducts = useMemo<ProductItem[]>(() => {
    return products ?? [];
  }, [products]);

  const requestedProducts = useMemo<ProductItem[]>(() => {
    return mostRequestedProducts ?? [];
  }, [mostRequestedProducts]);

  const outOfStockProducts = useMemo<ProductItem[]>(() => {
    return outOfStocks ?? [];
  }, [outOfStocks]);

  const loadProducts = useCallback(async () => {
    if (!businessId) {
      setInitialLoading(false);
      return;
    }

    try {
      await Promise.all([
        dispatch(getMostRequested({businessId})),
        dispatch(getOutOfStocks({businessId})),
        dispatch(getProducts({businessId})),
      ]);
    } catch (error) {
      console.log('Failed to load products dashboard:', error);
    } finally {
      setInitialLoading(false);
    }
  }, [businessId, dispatch]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const onRefresh = useCallback(async () => {
    if (!businessId) {
      return;
    }

    try {
      setRefreshing(true);
      await loadProducts();
    } finally {
      setRefreshing(false);
    }
  }, [businessId, loadProducts]);

  const summary = useMemo(() => {
    const lowStockProducts = allProducts.filter(product => {
      const qty = Number(product.available_qty ?? 0);
      return qty > 0 && qty <= 5;
    }).length;

    const totalStock = allProducts.reduce((sum, product) => {
      const qty = Number(product.available_qty ?? 0);
      return sum + (Number.isNaN(qty) ? 0 : qty);
    }, 0);

    return {
      totalProducts: allProducts.length,
      mostRequested: requestedProducts.length,
      outOfStock: outOfStockProducts.length,
      lowStock: lowStockProducts,
      totalStock,
    };
  }, [allProducts, requestedProducts, outOfStockProducts]);

  const handlePresentModalPress = useCallback(
    (title: SheetTitle, data: ProductItem[]) => {
      setSheetTitle(title);
      setModalData(data ?? []);
      bottomSheetModalRef.current?.present();
    },
    [],
  );

  const getProductKey = (product: ProductItem, index: number) => {
    return String(product.id ?? product.product_id ?? index);
  };

  const getProductName = (product: ProductItem) => {
    return product.product || 'Unnamed product';
  };

  const getProductSubtitle = (product: ProductItem) => {
    if (product.generic_name) {
      return product.generic_name;
    }

    return 'No generic name provided';
  };

  const getStockMeta = (qty?: string | number) => {
    const availableQty = Number(qty ?? 0);

    if (availableQty <= 0) {
      return {
        label: 'Out of stock',
        badge: styles.dangerBadge,
        text: styles.dangerBadgeText,
        icon: 'x-circle',
        iconColor: palette.red,
        iconBg: palette.redSoft,
      };
    }

    if (availableQty <= 5) {
      return {
        label: 'Low stock',
        badge: styles.warningBadge,
        text: styles.warningBadgeText,
        icon: 'alert-circle',
        iconColor: palette.amber,
        iconBg: palette.amberSoft,
      };
    }

    return {
      label: 'Available',
      badge: styles.successBadge,
      text: styles.successBadgeText,
      icon: 'check-circle',
      iconColor: palette.green,
      iconBg: palette.greenSoft,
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
    tone: 'blue' | 'orange' | 'green' | 'purple' | 'red';
    onPress?: () => void;
  }) => {
    const iconStyle =
      tone === 'orange'
        ? styles.orangeIcon
        : tone === 'green'
          ? styles.greenIcon
          : tone === 'purple'
            ? styles.purpleIcon
            : tone === 'red'
              ? styles.redIcon
              : styles.blueIcon;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        disabled={!onPress}
        onPress={onPress}
        style={styles.metricCard}>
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

  const renderEmptyState = (title: string, subtitle: string, icon: string) => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconWrap}>
        <Icon name={icon as any} size={24} color={palette.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySubtitle}>{subtitle}</Text>
    </View>
  );

  const renderProductCard = (
    product: ProductItem,
    index: number,
    compact = false,
  ) => {
    const stock = getStockMeta(product.available_qty);

    return (
      <TouchableOpacity
        key={getProductKey(product, index)}
        activeOpacity={0.9}
        style={compact ? styles.sheetProductCard : styles.productCard}
        onPress={() =>
          navigation.navigate('Product stocks', {
            item: product,
          })
        }>
        <View style={styles.productTopRow}>
          <View style={[styles.productIconWrap, {backgroundColor: stock.iconBg}]}>
            <Icon
              name={stock.icon as any}
              size={19}
              color={stock.iconColor}
            />
          </View>

          <View style={styles.productInfo}>
            <Text style={styles.productName} numberOfLines={1}>
              {getProductName(product)}
            </Text>
            <Text style={styles.productGeneric} numberOfLines={1}>
              {getProductSubtitle(product)}
            </Text>
          </View>

          <Icon name="chevron-right" size={20} color={palette.muted} />
        </View>

        <View style={styles.productBottomRow}>
          <View>
            <Text style={styles.qtyLabel}>Available Qty</Text>
            <Text style={styles.qtyValue}>{product.available_qty ?? 0}</Text>
          </View>

          <View style={[styles.badge, stock.badge]}>
            <Text style={[styles.badgeText, stock.text]}>{stock.label}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingState}>
          <View style={styles.loadingIconWrap}>
            <ActivityIndicator color={palette.primary} />
          </View>
          <Text style={styles.loadingTitle}>Loading products</Text>
          <Text style={styles.loadingSubtitle}>
            Please wait while we prepare your inventory overview.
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
                <Text style={styles.headerEyebrow}>Health Inventory</Text>
                <Text style={styles.headerTitle}>{businessName}</Text>
              </View>

              <View style={styles.headerIcon}>
                <Icon name="package" size={24} color={palette.white} />
              </View>
            </View>

            <Text style={styles.headerSubtitle}>
              Manage medicine, packages, stock availability, and product demand
              from one professional dashboard.
            </Text>

            <View style={styles.headerStatusRow}>
              <View style={styles.liveDot} />
              <Text style={styles.headerStatusText}>Inventory active</Text>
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
                  We could not find your business profile. Please complete
                  setup before managing products.
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Inventory Overview</Text>
            <Text style={styles.sectionSubtitle}>
              Pull down to refresh latest stock information
            </Text>
          </View>

          <View style={styles.metricGrid}>
            {renderMetricCard({
              title: 'All Products',
              value: summary.totalProducts,
              subtitle: 'Total listed products',
              icon: 'box',
              tone: 'blue',
            })}

            {renderMetricCard({
              title: 'Most Requested',
              value: summary.mostRequested,
              subtitle: 'High-demand products',
              icon: 'trending-up',
              tone: 'orange',
              onPress: () =>
                handlePresentModalPress(
                  'Most requested products',
                  requestedProducts,
                ),
            })}

            {renderMetricCard({
              title: 'Out of Stock',
              value: summary.outOfStock,
              subtitle: 'Needs restocking',
              icon: 'alert-triangle',
              tone: 'red',
              onPress: () =>
                handlePresentModalPress(
                  'Out of stock products',
                  outOfStockProducts,
                ),
            })}

            {renderMetricCard({
              title: 'Total Stock',
              value: summary.totalStock,
              subtitle: `${summary.lowStock} low-stock items`,
              icon: 'layers',
              tone: 'green',
            })}
          </View>

          <View style={styles.quickPanel}>
            <View>
              <Text style={styles.quickPanelTitle}>Quick Actions</Text>
              <Text style={styles.quickPanelSubtitle}>
                Add products or review stock alerts faster
              </Text>
            </View>

            <View style={styles.quickActionRow}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.quickAction}
                onPress={() => navigation.navigate('Add product')}>
                <View style={styles.quickActionIcon}>
                  <Icon name="plus" size={19} color={palette.primary} />
                </View>
                <Text style={styles.quickActionText}>Add Product</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.quickAction}
                onPress={() =>
                  handlePresentModalPress(
                    'Out of stock products',
                    outOfStockProducts,
                  )
                }>
                <View style={[styles.quickActionIcon, styles.orangeSoftIcon]}>
                  <Icon name="alert-circle" size={19} color={palette.orange} />
                </View>
                <Text style={styles.quickActionText}>Stock Alerts</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.productsSection}>
            <View style={styles.previewHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  All Products ({summary.totalProducts})
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Tap a product to manage stock
                </Text>
              </View>
            </View>

            {allProducts.length === 0
              ? renderEmptyState(
                  'No products found',
                  'Tap the add button to create your first product.',
                  'box',
                )
              : allProducts.map((product, index) =>
                  renderProductCard(product, index),
                )}
          </View>
        </ScrollView>

              <TouchableOpacity
        activeOpacity={0.9}
        style={styles.fab}
        onPress={() => navigation.navigate('Add product')}>
        <Icon name="plus" size={30} color={palette.white} />
      </TouchableOpacity>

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
                  {sheetTitle === 'Most requested products'
                    ? 'Products with strong customer demand'
                    : 'Products that need restocking attention'}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => bottomSheetModalRef.current?.dismiss()}
                style={styles.closeButton}>
                <Icon name="x" size={18} color={palette.text} />
              </TouchableOpacity>
            </View>

            {modalData.length === 0
              ? renderEmptyState(
                  'No products found',
                  'There are no products in this list right now.',
                  'package',
                )
              : modalData.map((product, index) =>
                  renderProductCard(product, index, true),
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
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
  paddingHorizontal: 18,
  paddingTop: 14,
  paddingBottom: 140,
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
  redIcon: {
    backgroundColor: palette.red,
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
    marginTop: 14,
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
  productsSection: {
    marginTop: 20,
  },
  previewHeader: {
    marginBottom: 12,
  },
  productCard: {
    backgroundColor: palette.card,
    borderRadius: 22,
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
  sheetProductCard: {
    backgroundColor: palette.card,
    borderRadius: 20,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.softBorder,
  },
  productTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  productGeneric: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
  },
  productBottomRow: {
    marginTop: 14,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: palette.softBorder,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyLabel: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  qtyValue: {
    marginTop: 2,
    color: palette.text,
    fontSize: 17,
    fontWeight: '900',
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
  fab: {
  position: 'absolute',
  right: 22,
  bottom: 28,
  width: 62,
  height: 62,
  borderRadius: 31,
  backgroundColor: palette.orange,
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 999,
  elevation: 12,
  shadowColor: '#0F172A',
  shadowOpacity: 0.22,
  shadowRadius: 12,
  shadowOffset: {
    width: 0,
    height: 6,
  },
  borderWidth: 4,
  borderColor: palette.white,
},
});

export default Products;