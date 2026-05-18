import React from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import {useSelector} from 'react-redux';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {colors} from '../utils/colors';
import {formatNumber} from '../utils/utilts';
import {addToCart, decrement} from '../../cart/cartSlice';
import {useAppDispatch, type RootState} from '../app/store';

type RawId = string | number;

type CartItem = {
  id?: number;
  product_id?: number;
  quantity?: number;
};

type ProductImageItem = {
  img_url?: string;
};

type ProductItem = {
  id?: RawId;
  product_id?: RawId;
  product?: string;
  name?: string;
  quantity?: number;
  business?: string;
  generic_name?: string;
  selling_price?: number | string;
  price?: number | string;
  available_qty?: number | string;
  img_url?: string;
  image?: string;
  images?: ProductImageItem[];
};

type ProductProps = {
  product: ProductItem;
  name?: string;
  img_url?: string;
  price?: number | string;
  onPress?: () => void;
};

const toNumberOrNull = (value: unknown): number | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const toSafeNumber = (value: unknown, fallback = 0): number => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const Product = ({product, name, img_url, price, onPress}: ProductProps) => {
  const dispatch = useAppDispatch();

  const cartState = useSelector((state: RootState) => state.cart as unknown);

  const cartItems: CartItem[] = Array.isArray(cartState)
    ? cartState
    : Array.isArray((cartState as {items?: CartItem[]})?.items)
    ? ((cartState as {items?: CartItem[]}).items ?? [])
    : Array.isArray((cartState as {cart?: CartItem[]})?.cart)
    ? ((cartState as {cart?: CartItem[]}).cart ?? [])
    : [];

  const resolvedId = toNumberOrNull(product?.product_id ?? product?.id);
  const displayName = name ?? product?.product ?? product?.name ?? 'Unnamed product';
  const displayGeneric = product?.generic_name ?? 'Health product';
  const displayPrice = toSafeNumber(
    price ?? product?.selling_price ?? product?.price,
    0,
  );
  const availableQty = toSafeNumber(product?.available_qty, 0);

  const safeImage =
    (typeof img_url === 'string' && img_url.trim().length > 0
      ? img_url
      : typeof product?.img_url === 'string' && product.img_url.trim().length > 0
      ? product.img_url
      : typeof product?.image === 'string' && product.image.trim().length > 0
      ? product.image
      : typeof product?.images?.[0]?.img_url === 'string' &&
        product.images[0].img_url!.trim().length > 0
      ? product.images[0].img_url
      : '') || '';

  const cartItem = cartItems.find(item => {
    const itemId = toNumberOrNull(item?.product_id ?? item?.id);
    return itemId !== null && resolvedId !== null && itemId === resolvedId;
  });

  const itemQuantity = toSafeNumber(cartItem?.quantity, 0);
  const hasImage = safeImage.length > 0;

  return (
    <View style={styles.card}>
      <TouchableOpacity activeOpacity={0.9} onPress={onPress}>
        <View style={styles.imageWrap}>
          {hasImage ? (
            <Image source={{uri: safeImage}} resizeMode="cover" style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <View style={styles.placeholderIconCircle}>
                <FontAwesome5
                  iconStyle="solid"
                  name="capsules"
                  color={colors.secondaryOrange ?? '#F97316'}
                  size={22}
                />
              </View>
              <Text style={styles.placeholderText}>No image</Text>
            </View>
          )}

          <View style={styles.badge}>
            <FontAwesome5
              iconStyle="solid"
              name="shield-alt"
              color="#1D4ED8"
              size={10}
            />
            <Text style={styles.badgeText}>Health Product</Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text numberOfLines={2} style={styles.title}>
            {displayName}
          </Text>

          <Text numberOfLines={1} style={styles.genericText}>
            {displayGeneric}
          </Text>

          <Text style={styles.priceText}>Tsh {formatNumber(displayPrice)}</Text>

          <View style={styles.metaRow}>
            <View style={styles.stockChip}>
              <Text style={styles.stockChipText}>Stock: {availableQty}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.footer}>
        <View style={styles.qtyControl}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => {
              if (resolvedId === null) {
                return;
              }

              dispatch(decrement(resolvedId));
            }}>
            <FontAwesome5
              iconStyle="solid"
              name="minus"
              color="#102A43"
              size={12}
            />
          </TouchableOpacity>

          <View style={styles.qtyValueWrap}>
            <Text style={styles.qtyValue}>{itemQuantity}</Text>
          </View>

          <TouchableOpacity
            style={[styles.iconButton, styles.plusButton]}
            onPress={() => {
              if (resolvedId === null) {
                return;
              }

              const payload = {
                ...product,
                id: resolvedId,
                product_id: resolvedId,
                selling_price: displayPrice,
                price: displayPrice,
                quantity: toSafeNumber(product?.quantity, 1),
                img_url: safeImage,
                image: safeImage,
              } as Parameters<typeof addToCart>[0];

              dispatch(addToCart(payload));
            }}>
            <FontAwesome5
              iconStyle="solid"
              name="plus"
              color="#FFFFFF"
              size={12}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E6EDF7',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  imageWrap: {
    height: 135,
    backgroundColor: '#F4F8FF',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFF4EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  placeholderText: {
    fontSize: 12,
    color: '#6B7A90',
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#E6EDF7',
  },
  badgeText: {
    marginLeft: 6,
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  content: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
  },
  title: {
    minHeight: 38,
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '800',
    color: '#102A43',
  },
  genericText: {
    marginTop: 4,
    fontSize: 11,
    color: '#6B7A90',
  },
  priceText: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '800',
    color: '#1D4ED8',
  },
  metaRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockChip: {
    backgroundColor: '#ECFDF5',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stockChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },
  footer: {
    paddingHorizontal: 12,
    paddingBottom: 14,
  },
  qtyControl: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E6EDF7',
    borderRadius: 21,
    backgroundColor: '#FAFCFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  iconButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFF4EC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusButton: {
    backgroundColor: '#F97316',
  },
  qtyValueWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#102A43',
  },
});

export default Product;