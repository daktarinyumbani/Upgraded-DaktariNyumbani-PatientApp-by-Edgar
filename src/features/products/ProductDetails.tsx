import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import Carousel from 'react-native-reanimated-carousel';
import {Feather as Icon} from '@react-native-vector-icons/feather';

type ProductImage = {
  img_url: string;
};

type ProductItem = {
  product: string;
  generic_name?: string;
  available_qty?: number | string;
  selling_price?: number | string;
  buying_price?: number | string;
  description?: string;
  images?: ProductImage[];
};

type PharmStackParamList = {
  ProductDetails: {
    product: ProductItem;
  };
};

type Props = NativeStackScreenProps<PharmStackParamList, 'ProductDetails'>;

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

const ProductDetails: React.FC<Props> = ({route}) => {
  const {product} = route.params;
  const {width} = useWindowDimensions();

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const images = useMemo(() => {
    return product.images?.filter(item => !!item?.img_url) ?? [];
  }, [product.images]);

  const productName = product.product || 'Product';
  const genericName = product.generic_name || 'Generic not provided';

  const quantity = Number(product.available_qty ?? 0);
  const price = Number(product.selling_price ?? 0);

  const formatCurrency = (value: number | string | undefined) => {
    const amount = Number(value ?? 0);

    if (Number.isNaN(amount)) {
      return 'TZS 0';
    }

    return `TZS ${amount.toLocaleString()}`;
  };

  const stockMeta = useMemo(() => {
    if (quantity <= 0) {
      return {
        label: 'Out of stock',
        icon: 'x-circle',
        container: styles.dangerBadge,
        text: styles.dangerBadgeText,
      };
    }

    if (quantity <= 5) {
      return {
        label: 'Low stock',
        icon: 'alert-circle',
        container: styles.warningBadge,
        text: styles.warningBadgeText,
      };
    }

    return {
      label: 'Available',
      icon: 'check-circle',
      container: styles.successBadge,
      text: styles.successBadgeText,
    };
  }, [quantity]);

  const carouselHeight = Math.min(width * 0.78, 340);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.imageCard}>
          {images.length > 0 ? (
            <>
              <Carousel
                loop={images.length > 1}
                width={width - 36}
                height={carouselHeight}
                autoPlay={images.length > 1}
                data={images}
                scrollAnimationDuration={900}
                onSnapToItem={index => setActiveImageIndex(index)}
                renderItem={({item}: {item: ProductImage}) => (
                  <View style={styles.carouselItem}>
                    <Image
                      source={{uri: item.img_url}}
                      resizeMode="cover"
                      style={[
                        styles.productImage,
                        {
                          width: width - 36,
                          height: carouselHeight,
                        },
                      ]}
                    />
                  </View>
                )}
              />

              <View style={styles.imageOverlay}>
                <View style={[styles.stockBadge, stockMeta.container]}>
                  <Icon
                    name={stockMeta.icon as any}
                    size={14}
                    color={
                      quantity <= 0
                        ? palette.red
                        : quantity <= 5
                          ? palette.amber
                          : palette.green
                    }
                  />
                  <Text style={[styles.stockBadgeText, stockMeta.text]}>
                    {stockMeta.label}
                  </Text>
                </View>
              </View>

              {images.length > 1 ? (
                <View style={styles.dotsRow}>
                  {images.map((_, index) => (
                    <View
                      key={String(index)}
                      style={[
                        styles.dot,
                        activeImageIndex === index && styles.activeDot,
                      ]}
                    />
                  ))}
                </View>
              ) : null}
            </>
          ) : (
            <View style={[styles.emptyImageBox, {height: carouselHeight}]}>
              <View style={styles.emptyImageIcon}>
                <Icon name="package" size={34} color={palette.primary} />
              </View>
              <Text style={styles.emptyImageTitle}>No product image</Text>
              <Text style={styles.emptyImageText}>
                Product image will appear here once uploaded.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.productHeaderCard}>
          <View style={styles.productTitleRow}>
            <View style={styles.productIconWrap}>
              <Icon name="shopping-bag" size={22} color={palette.primary} />
            </View>

            <View style={styles.productTitleInfo}>
              <Text style={styles.productName}>{productName}</Text>
              <Text style={styles.genericName}>{genericName}</Text>
            </View>
          </View>

          <View style={styles.pricePanel}>
            <View>
              <Text style={styles.priceLabel}>Selling Price</Text>
              <Text style={styles.priceValue}>
                {formatCurrency(product.selling_price)}
              </Text>
            </View>

            <View style={[styles.stockBadge, stockMeta.container]}>
              <Icon
                name={stockMeta.icon as any}
                size={14}
                color={
                  quantity <= 0
                    ? palette.red
                    : quantity <= 5
                      ? palette.amber
                      : palette.green
                }
              />
              <Text style={[styles.stockBadgeText, stockMeta.text]}>
                {stockMeta.label}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIconBlue}>
              <Icon name="layers" size={18} color={palette.primary} />
            </View>
            <Text style={styles.statValue}>{product.available_qty ?? 0}</Text>
            <Text style={styles.statLabel}>Available Qty</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconOrange}>
              <Icon name="tag" size={18} color={palette.orange} />
            </View>
            <Text style={styles.statValue}>{formatCurrency(price)}</Text>
            <Text style={styles.statLabel}>Unit Price</Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Icon name="info" size={18} color={palette.primary} />
            </View>
            <View>
              <Text style={styles.sectionTitle}>About the Product</Text>
              <Text style={styles.sectionSubtitle}>
                Product information and description
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Product Name</Text>
            <Text style={styles.detailValue}>{productName}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Generic Name</Text>
            <Text style={styles.detailValue}>{genericName}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Quantity</Text>
            <Text style={styles.detailValue}>{product.available_qty ?? 0}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Price</Text>
            <Text style={styles.detailValue}>
              {formatCurrency(product.selling_price)}
            </Text>
          </View>
        </View>

        <View style={styles.descriptionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconOrange}>
              <Icon name="file-text" size={18} color={palette.orange} />
            </View>
            <View>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.sectionSubtitle}>
                Additional product details
              </Text>
            </View>
          </View>

          <Text style={styles.descriptionText}>
            {product.description?.trim()
              ? product.description
              : 'No description has been provided for this product.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProductDetails;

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
  imageCard: {
    backgroundColor: palette.card,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 3,
  },
  carouselItem: {
    flex: 1,
    backgroundColor: palette.card,
  },
  productImage: {
    borderRadius: 28,
  },
  imageOverlay: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 14,
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: 'rgba(15, 23, 42, 0.24)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.55)',
    marginHorizontal: 3,
  },
  activeDot: {
    width: 18,
    backgroundColor: palette.white,
  },
  emptyImageBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 26,
    backgroundColor: palette.primarySoft,
  },
  emptyImageIcon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyImageTitle: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '900',
  },
  emptyImageText: {
    marginTop: 6,
    color: palette.muted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  productHeaderCard: {
    marginTop: 16,
    backgroundColor: palette.card,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 2,
  },
  productTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 20,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  productTitleInfo: {
    flex: 1,
  },
  productName: {
    color: palette.text,
    fontSize: 20,
    fontWeight: '900',
  },
  genericName: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  pricePanel: {
    marginTop: 16,
    backgroundColor: palette.background,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: palette.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    color: palette.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  priceValue: {
    marginTop: 3,
    color: palette.primary,
    fontSize: 20,
    fontWeight: '900',
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
  },
  stockBadgeText: {
    marginLeft: 6,
    fontSize: 11,
    fontWeight: '900',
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
  statsGrid: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: palette.card,
    borderRadius: 22,
    padding: 15,
    borderWidth: 1,
    borderColor: palette.softBorder,
  },
  statIconBlue: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statIconOrange: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '900',
  },
  statLabel: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  detailsCard: {
    marginTop: 16,
    backgroundColor: palette.card,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.softBorder,
  },
  descriptionCard: {
    marginTop: 16,
    backgroundColor: palette.card,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.softBorder,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionIconOrange: {
    width: 40,
    height: 40,
    borderRadius: 17,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 16,
    fontWeight: '900',
  },
  sectionSubtitle: {
    marginTop: 3,
    color: palette.muted,
    fontSize: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  detailLabel: {
    color: palette.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    color: palette.text,
    fontSize: 13,
    fontWeight: '900',
  },
  divider: {
    height: 1,
    backgroundColor: palette.softBorder,
    marginVertical: 13,
  },
  descriptionText: {
    color: palette.text,
    fontSize: 13,
    lineHeight: 21,
    fontWeight: '600',
  },
});