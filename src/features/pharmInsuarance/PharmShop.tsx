import React, {useEffect} from 'react';
import {
  Text,
  SafeAreaView,
  TouchableOpacity,
  Linking,
  StyleSheet,
  View,
  FlatList,
} from 'react-native';
import {useSelector} from 'react-redux';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import FloatCart from '../../components/FloatCart';
import ProductCard from '../../components/Product';
import {cartTotalSelector} from '../../../cart/cartSelectors';
import {RootState, useAppDispatch} from '../../app/store';
import {getProducts} from '../products/ProductSlice';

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
};

type ShopType = {
  id?: string | number;
  name?: string;
  latitude?: string | number;
  longitude?: string | number;
};

type ProductImageItem = {
  img_url?: string;
};

type ShopProduct = {
  id?: string | number;
  product_id?: string | number;
  product?: string;
  name?: string;
  selling_price?: string | number;
  price?: string | number;
  generic_name?: string;
  available_qty?: string | number;
  images?: ProductImageItem[];
  img_url?: string;
  image?: string;
  business?: string;
};

const PharmShop = ({route, navigation}: any) => {
  const total = useSelector(cartTotalSelector);
  const dispatch = useAppDispatch();

  const shop: ShopType | undefined = route?.params?.shop;
  const shopId = shop?.id;
  const {products, loading} = useSelector((state: RootState) => state.products);

  const productsArray: ShopProduct[] = Array.isArray(products) ? products : [];

  useEffect(() => {
    if (shopId !== undefined && shopId !== null) {
      dispatch(getProducts({businessId: shopId}));
    }
  }, [dispatch, shopId]);

  const handleDirection = () => {
    if (
      shop?.latitude !== undefined &&
      shop?.latitude !== null &&
      shop?.longitude !== undefined &&
      shop?.longitude !== null
    ) {
      Linking.openURL(`geo:${shop.latitude},${shop.longitude}`);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) {
      return 'PH';
    }

    const parts = name.trim().split(' ').filter(Boolean);
    const first = parts[0]?.charAt(0)?.toUpperCase() ?? '';
    const second = parts[1]?.charAt(0)?.toUpperCase() ?? '';

    return `${first}${second}` || 'PH';
  };

  const renderProduct = ({
    item,
    index,
  }: {
    item: ShopProduct;
    index: number;
  }) => {
    const resolvedId = item?.product_id ?? item?.id ?? `temp-${index}`;

    const normalizedProduct = {
      ...item,
      product_id: resolvedId,
    };

    return (
      <View style={styles.productItemWrap}>
        <ProductCard
          onPress={() => {}}
          name={item?.product ?? item?.name ?? 'Unnamed Product'}
          price={item?.selling_price ?? item?.price ?? 0}
          img_url={
            item?.images?.[0]?.img_url ?? item?.img_url ?? item?.image ?? ''
          }
          product={normalizedProduct}
        />
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.page}>
          <View style={styles.fixedTop}>
            <View style={styles.heroCard}>
              <View style={styles.heroTopRow}>
                <View style={styles.shopAvatar}>
                  <Text style={styles.shopAvatarText}>
                    {getInitials(shop?.name)}
                  </Text>
                </View>

                <View style={styles.heroTextWrap}>
                  <View style={styles.heroBadge}>
                    <View style={styles.heroBadgeDot} />
                    <Text style={styles.heroBadgeText}>Health Shop</Text>
                  </View>

                  <Text style={styles.shopTitle}>{shop?.name ?? 'Pharmacy'}</Text>
                  <Text style={styles.shopSubtitle}>
                    Browse trusted health products, pharmacy items, and wellness
                    essentials.
                  </Text>
                </View>
              </View>

              <View style={styles.heroActionRow}>
                <TouchableOpacity
                  onPress={handleDirection}
                  activeOpacity={0.9}
                  style={styles.directionButton}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="map-marker-alt"
                    size={14}
                    color={palette.white}
                  />
                  <Text style={styles.directionButtonText}>Get Direction</Text>
                </TouchableOpacity>

                <View style={styles.statusChip}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="check-circle"
                    size={12}
                    color={palette.successText}
                  />
                  <Text style={styles.statusChipText}>Available</Text>
                </View>
              </View>
            </View>

            <View style={styles.summaryCard}>
              <View style={styles.summaryIconWrap}>
                <FontAwesome5
                  iconStyle="solid"
                  name="capsules"
                  size={18}
                  color={palette.primaryBlue}
                />
              </View>

              <View style={styles.summaryTextWrap}>
                <Text style={styles.summaryTitle}>Shop Products</Text>
                <Text style={styles.summaryText}>
                  {productsArray.length
                    ? `${productsArray.length} product${productsArray.length > 1 ? 's' : ''} available`
                    : 'Explore the available health products below'}
                </Text>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Available Products</Text>
              <Text style={styles.sectionSubtitle}>
                Health essentials, pharmacy items, and wellness products
              </Text>
            </View>
          </View>

          <View style={styles.productsPanel}>
            {loading ? (
              <View style={styles.stateCard}>
                <Text style={styles.stateTitle}>Loading products...</Text>
                <Text style={styles.stateText}>
                  Please wait while we prepare the shop items.
                </Text>
              </View>
            ) : productsArray.length > 0 ? (
              <FlatList
                style={styles.productsList}
                data={productsArray}
                renderItem={renderProduct}
                keyExtractor={(item, index) =>
                  String(item?.product_id ?? item?.id ?? index)
                }
                numColumns={2}
                showsVerticalScrollIndicator={false}
                columnWrapperStyle={styles.columnWrap}
                contentContainerStyle={styles.productsListContent}
                keyboardShouldPersistTaps="handled"
              />
            ) : (
              <View style={styles.stateCard}>
                <Text style={styles.stateTitle}>No products available</Text>
                <Text style={styles.stateText}>
                  This shop has no visible products at the moment.
                </Text>
              </View>
            )}
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.floatCartWrap}>
        <FloatCart
          cart={total}
          onPress={() => navigation.navigate('CartDetails')}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  page: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  fixedTop: {
    flexShrink: 0,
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
  shopAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: palette.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  shopAvatarText: {
    color: palette.primaryOrange,
    fontSize: 20,
    fontWeight: '800',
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
  shopTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: palette.white,
  },
  shopSubtitle: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
    color: '#DCE8FF',
  },
  heroActionRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  directionButton: {
    height: 46,
    borderRadius: 14,
    backgroundColor: palette.primaryOrange,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  directionButtonText: {
    color: palette.white,
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.successBg,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusChipText: {
    color: palette.successText,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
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
  summaryIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.lightBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  summaryTextWrap: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: palette.textDark,
  },
  summaryText: {
    marginTop: 4,
    fontSize: 12,
    color: palette.textMuted,
    lineHeight: 18,
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: palette.textDark,
  },
  sectionSubtitle: {
    marginTop: 4,
    fontSize: 12,
    color: palette.textMuted,
  },
  productsPanel: {
    flex: 1,
    minHeight: 250,
    backgroundColor: palette.lightBlue,
    borderWidth: 1,
    borderColor: '#D7E7FF',
    borderRadius: 20,
    paddingTop: 10,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  productsList: {
    flex: 1,
  },
  productsListContent: {
    paddingBottom: 120,
  },
  columnWrap: {
    justifyContent: 'space-between',
  },
  productItemWrap: {
    width: '48%',
    marginBottom: 14,
  },
  stateCard: {
    backgroundColor: palette.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  stateTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.textDark,
  },
  stateText: {
    marginTop: 6,
    fontSize: 12,
    color: palette.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  floatCartWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
});

export default PharmShop;