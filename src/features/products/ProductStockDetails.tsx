import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  ToastAndroid,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetModalProvider,
} from '@gorhom/bottom-sheet';
import {useSelector} from 'react-redux';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import MoreItemDetail from '../../components/MoreItemDetails';
import EditItemDetails from '../../components/EditItemDetails';
import {RootState, useAppDispatch} from '../../app/store';
import {deleteProductStock, getProductStocks} from './ProductSlice';

type ProductStock = {
  id: number;
  banch?: string;
  batch?: string;
  qty?: number;
  remaining_qty?: number;
  created_at?: string;
  status?: string;
  date?: string;
  [key: string]: any;
};

type SheetAction = 'view' | 'edit' | null;

const palette = {
  primary: '#1D4ED8',
  primarySoft: '#EAF2FF',
  orange: '#F97316',
  orangeSoft: '#FFF1E8',
  green: '#16A34A',
  greenSoft: '#EAFBF1',
  red: '#DC2626',
  redSoft: '#FFF1F2',
  amber: '#D97706',
  amberSoft: '#FFF7ED',
  background: '#F7FAFF',
  card: '#FFFFFF',
  text: '#102A43',
  muted: '#6B7A90',
  border: '#E6EDF7',
  softBorder: '#EEF4FC',
  white: '#FFFFFF',
};

const ProductStockDetails = ({route}: any) => {
  const {item} = route.params;

  const dispatch = useAppDispatch();

  const [refreshing, setRefreshing] = useState(false);
  const [itemSelected, setItemSelected] = useState<ProductStock | null>(null);
  const [action, setAction] = useState<SheetAction>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['45%', '82%'], []);

  const {loading, productStocks} = useSelector(
    (state: RootState) => state.products,
  );

  const {user} = useSelector((state: RootState) => state.user);

  const businessId = user?.business?.id;
  const productId = item?.product_id ?? item?.id;

  const productName =
    item?.product || item?.name || item?.brand?.name || 'Product Stock';

  const genericName = item?.generic_name || item?.generic?.name || null;

  const stocks = useMemo<ProductStock[]>(() => {
    return Array.isArray(productStocks)
      ? (productStocks as ProductStock[])
      : [];
  }, [productStocks]);

  const summary = useMemo(() => {
    const totalQty = stocks.reduce((sum, stock) => {
      const qty = Number(stock.qty ?? 0);
      return sum + (Number.isNaN(qty) ? 0 : qty);
    }, 0);

    const remainingQty = stocks.reduce((sum, stock) => {
      const remaining = Number(stock.remaining_qty ?? stock.qty ?? 0);
      return sum + (Number.isNaN(remaining) ? 0 : remaining);
    }, 0);

    const emptyBatches = stocks.filter(stock => {
      const remaining = Number(stock.remaining_qty ?? stock.qty ?? 0);
      return remaining <= 0;
    }).length;

    return {
      totalBatches: stocks.length,
      totalQty,
      remainingQty,
      emptyBatches,
    };
  }, [stocks]);

  const loadStocks = useCallback(async () => {
    if (!businessId || !productId) {
      return;
    }

    await dispatch(
      getProductStocks({
        businessId,
        productId,
      }),
    ).unwrap();
  }, [dispatch, businessId, productId]);

  useEffect(() => {
    loadStocks().catch(error => {
      console.log('Failed to load product stocks:', error);
    });
  }, [loadStocks]);

  const onRefresh = useCallback(async () => {
    if (!businessId || !productId) {
      return;
    }

    try {
      setRefreshing(true);
      await loadStocks();
    } catch (error) {
      ToastAndroid.show('Unable to refresh stock.', ToastAndroid.SHORT);
    } finally {
      setRefreshing(false);
    }
  }, [businessId, productId, loadStocks]);

  const openSheet = useCallback((selectedItem: ProductStock, type: SheetAction) => {
    setItemSelected(selectedItem);
    setAction(type);
    bottomSheetModalRef.current?.present();
  }, []);

  const confirmDelete = useCallback(
    (selectedItem: ProductStock) => {
      const batchNumber = selectedItem?.banch || selectedItem?.batch || selectedItem?.id;

      Alert.alert(
        `Delete stock #${batchNumber}?`,
        'This action will remove this stock record from your inventory.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              if (selectedItem?.id == null) {
                return;
              }

              try {
                setDeletingId(selectedItem.id);

                const result = await dispatch(
                  deleteProductStock({
                    stockId: selectedItem.id,
                  }),
                ).unwrap();

                if (result?.status) {
                  ToastAndroid.show(
                    'Stock deleted successfully.',
                    ToastAndroid.SHORT,
                  );

                  await loadStocks();
                } else {
                  ToastAndroid.show(
                    'Unable to delete stock. Please try again.',
                    ToastAndroid.SHORT,
                  );
                }
              } catch (error) {
                console.log('Delete stock error:', error);
                ToastAndroid.show(
                  'Unable to delete stock. Please try again.',
                  ToastAndroid.SHORT,
                );
              } finally {
                setDeletingId(null);
              }
            },
          },
        ],
      );
    },
    [dispatch, loadStocks],
  );

  const getBatchNumber = (stock: ProductStock) => {
    return stock.banch || stock.batch || stock.id;
  };

  const formatDate = (value?: string) => {
    if (!value) {
      return 'Not available';
    }

    return value;
  };

  const getStockMeta = (stock: ProductStock) => {
    const remaining = Number(stock.remaining_qty ?? stock.qty ?? 0);
    const status = String(stock.status ?? '').toLowerCase();

    if (remaining <= 0 || status.includes('out')) {
      return {
        label: stock.status || 'Out of stock',
        icon: 'x-circle',
        badge: styles.dangerBadge,
        text: styles.dangerBadgeText,
        iconWrap: styles.dangerIconWrap,
        iconColor: palette.red,
      };
    }

    if (remaining <= 5 || status.includes('low')) {
      return {
        label: stock.status || 'Low stock',
        icon: 'alert-circle',
        badge: styles.warningBadge,
        text: styles.warningBadgeText,
        iconWrap: styles.warningIconWrap,
        iconColor: palette.amber,
      };
    }

    return {
      label: stock.status || 'Available',
      icon: 'check-circle',
      badge: styles.successBadge,
      text: styles.successBadgeText,
      iconWrap: styles.successIconWrap,
      iconColor: palette.green,
    };
  };

  const renderMetricCard = ({
    title,
    value,
    subtitle,
    icon,
    tone,
  }: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: string;
    tone: 'blue' | 'orange' | 'green' | 'red';
  }) => {
    const iconStyle =
      tone === 'orange'
        ? styles.orangeIcon
        : tone === 'green'
          ? styles.greenIcon
          : tone === 'red'
            ? styles.redIcon
            : styles.blueIcon;

    return (
      <View style={styles.metricCard}>
        <View style={[styles.metricIconWrap, iconStyle]}>
          <Icon name={icon as any} size={20} color={palette.white} />
        </View>

        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricTitle}>{title}</Text>
        <Text style={styles.metricSubtitle}>{subtitle}</Text>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyIconWrap}>
        <Icon name="archive" size={26} color={palette.primary} />
      </View>

      <Text style={styles.emptyTitle}>No stock records found</Text>
      <Text style={styles.emptySubtitle}>
        Stock batches for this product will appear here once added.
      </Text>
    </View>
  );

  const renderStockCard = (stock: ProductStock) => {
    const meta = getStockMeta(stock);
    const isDeleting = deletingId === stock.id;

    return (
      <View key={String(stock.id)} style={styles.stockCard}>
        <View style={styles.stockCardTop}>
          <View style={[styles.stockIconWrap, meta.iconWrap]}>
            <Icon name={meta.icon as any} size={20} color={meta.iconColor} />
          </View>

          <View style={styles.stockInfo}>
            <Text style={styles.stockTitle}>Batch #{getBatchNumber(stock)}</Text>
            <Text style={styles.stockDate}>
              Created: {formatDate(stock.date ?? stock.created_at)}
            </Text>
          </View>

          <View style={[styles.badge, meta.badge]}>
            <Text style={[styles.badgeText, meta.text]}>{meta.label}</Text>
          </View>
        </View>

        <View style={styles.stockStatsRow}>
          <View style={styles.stockStatBox}>
            <Text style={styles.stockStatLabel}>Initial Qty</Text>
            <Text style={styles.stockStatValue}>{stock.qty ?? 0}</Text>
          </View>

          <View style={styles.stockStatBox}>
            <Text style={styles.stockStatLabel}>Remaining</Text>
            <Text style={styles.stockStatValue}>
              {stock.remaining_qty ?? stock.qty ?? 0}
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.secondaryActionButton}
            onPress={() => openSheet(stock, 'view')}>
            <Icon name="eye" size={16} color={palette.primary} />
            <Text style={styles.secondaryActionText}>View</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.secondaryActionButton}
            onPress={() => openSheet(stock, 'edit')}>
            <Icon name="edit-2" size={16} color={palette.orange} />
            <Text style={styles.orangeActionText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            disabled={isDeleting}
            style={[
              styles.deleteActionButton,
              isDeleting && styles.disabledActionButton,
            ]}
            onPress={() => confirmDelete(stock)}>
            {isDeleting ? (
              <ActivityIndicator size="small" color={palette.red} />
            ) : (
              <Icon name="trash-2" size={16} color={palette.red} />
            )}
            <Text style={styles.deleteActionText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const isInitialLoading = loading && stocks.length === 0 && !refreshing;

  return (
    <BottomSheetModalProvider>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }>
          <View style={styles.headerCard}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerEyebrow}>Stock Management</Text>
                <Text style={styles.headerTitle}>{productName}</Text>
              </View>

              <View style={styles.headerIcon}>
                <Icon name="layers" size={24} color={palette.white} />
              </View>
            </View>

            {genericName ? (
              <Text style={styles.headerSubtitle}>{genericName}</Text>
            ) : (
              <Text style={styles.headerSubtitle}>
                Manage product batches, available stock, and stock actions.
              </Text>
            )}

            <View style={styles.headerStatusRow}>
              <View style={styles.liveDot} />
              <Text style={styles.headerStatusText}>Inventory tracking active</Text>
            </View>
          </View>

          {!businessId || !productId ? (
            <View style={styles.warningCard}>
              <View style={styles.warningIcon}>
                <Icon name="alert-triangle" size={20} color={palette.orange} />
              </View>

              <View style={styles.warningInfo}>
                <Text style={styles.warningTitle}>Stock information missing</Text>
                <Text style={styles.warningText}>
                  We could not find the business or product information needed
                  to load this stock list.
                </Text>
              </View>
            </View>
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Stock Overview</Text>
            <Text style={styles.sectionSubtitle}>
              Pull down to refresh latest stock records
            </Text>
          </View>

          <View style={styles.metricGrid}>
            {renderMetricCard({
              title: 'Batches',
              value: summary.totalBatches,
              subtitle: 'Total stock records',
              icon: 'archive',
              tone: 'blue',
            })}

            {renderMetricCard({
              title: 'Total Qty',
              value: summary.totalQty,
              subtitle: 'Original quantity',
              icon: 'box',
              tone: 'orange',
            })}

            {renderMetricCard({
              title: 'Remaining',
              value: summary.remainingQty,
              subtitle: 'Available quantity',
              icon: 'check-circle',
              tone: 'green',
            })}

            {renderMetricCard({
              title: 'Empty',
              value: summary.emptyBatches,
              subtitle: 'Out of stock batches',
              icon: 'alert-triangle',
              tone: 'red',
            })}
          </View>

          <View style={styles.stockSection}>
            <View style={styles.stockSectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Stock Batches</Text>
                <Text style={styles.sectionSubtitle}>
                  View, edit, or delete stock records
                </Text>
              </View>
            </View>

            {isInitialLoading ? (
              <View style={styles.loadingCard}>
                <ActivityIndicator color={palette.primary} />
                <Text style={styles.loadingText}>Loading stock records...</Text>
              </View>
            ) : stocks.length === 0 ? (
              renderEmptyState()
            ) : (
              stocks.map(renderStockCard)
            )}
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
                <Text style={styles.sheetMainTitle}>
                  {action === 'view'
                    ? `Batch #${itemSelected ? getBatchNumber(itemSelected) : ''}`
                    : `Edit Batch #${
                        itemSelected ? getBatchNumber(itemSelected) : ''
                      }`}
                </Text>

                <Text style={styles.sheetMainSubtitle}>
                  {action === 'view'
                    ? 'Review stock batch details'
                    : 'Update stock batch information'}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => bottomSheetModalRef.current?.dismiss()}
                style={styles.closeButton}>
                <Icon name="x" size={18} color={palette.text} />
              </TouchableOpacity>
            </View>

            {itemSelected && action === 'view' ? (
              <MoreItemDetail itemSelected={itemSelected} />
            ) : itemSelected && action === 'edit' ? (
              <EditItemDetails itemSelected={itemSelected} />
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>No stock selected</Text>
                <Text style={styles.emptySubtitle}>
                  Select a stock record to view or edit details.
                </Text>
              </View>
            )}
          </BottomSheetScrollView>
        </BottomSheetModal>
      </SafeAreaView>
    </BottomSheetModalProvider>
  );
};

export default ProductStockDetails;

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
  metricIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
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
  redIcon: {
    backgroundColor: palette.red,
  },
  metricValue: {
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
  stockSection: {
    marginTop: 8,
  },
  stockSectionHeader: {
    marginBottom: 12,
  },
  stockCard: {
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
  stockCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  successIconWrap: {
    backgroundColor: palette.greenSoft,
  },
  warningIconWrap: {
    backgroundColor: palette.amberSoft,
  },
  dangerIconWrap: {
    backgroundColor: palette.redSoft,
  },
  stockInfo: {
    flex: 1,
  },
  stockTitle: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  stockDate: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
  },
  stockStatsRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stockStatBox: {
    width: '48%',
    backgroundColor: palette.background,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  stockStatLabel: {
    color: palette.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  stockStatValue: {
    marginTop: 4,
    color: palette.text,
    fontSize: 18,
    fontWeight: '900',
  },
  actionRow: {
    marginTop: 14,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: palette.softBorder,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondaryActionButton: {
    flex: 1,
    height: 42,
    marginRight: 8,
    borderRadius: 15,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  secondaryActionText: {
    marginLeft: 6,
    color: palette.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  orangeActionText: {
    marginLeft: 6,
    color: palette.orange,
    fontSize: 12,
    fontWeight: '900',
  },
  deleteActionButton: {
    flex: 1,
    height: 42,
    borderRadius: 15,
    backgroundColor: palette.redSoft,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabledActionButton: {
    opacity: 0.6,
  },
  deleteActionText: {
    marginLeft: 6,
    color: palette.red,
    fontSize: 12,
    fontWeight: '900',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    maxWidth: 110,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
  },
  successBadge: {
    backgroundColor: palette.greenSoft,
  },
  successBadgeText: {
    color: palette.green,
  },
  warningBadge: {
    backgroundColor: palette.amberSoft,
  },
  warningBadgeText: {
    color: palette.amber,
  },
  dangerBadge: {
    backgroundColor: palette.redSoft,
  },
  dangerBadgeText: {
    color: palette.red,
  },
  loadingCard: {
    backgroundColor: palette.card,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.softBorder,
  },
  loadingText: {
    marginTop: 10,
    color: palette.muted,
    fontSize: 13,
    fontWeight: '700',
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
});