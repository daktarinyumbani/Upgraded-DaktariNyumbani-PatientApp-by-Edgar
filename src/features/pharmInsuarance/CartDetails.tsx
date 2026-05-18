import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import {useSelector} from 'react-redux';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {Divider} from 'react-native-paper';

import {PageContainer} from '../../components/PageContainer';
import {colors} from '../../utils/colors';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {formatNumber} from '../../utils/utilts';
import {useAppDispatch, RootState} from '../../app/store';
import {increment, decrement, removeItem} from '../../../cart/cartSlice';
import {
  cartTotalPriceSelector,
  cartTotalSelector,
} from '../../../cart/cartSelectors';

type RawId = string | number;

type CartItem = {
  id?: RawId;
  product_id?: RawId;
  product?: string;
  business?: string;
  quantity?: number;
  selling_price?: number | string;
  images?: Array<{
    img_url?: string;
  }>;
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

const CartDetails = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const total = useSelector(cartTotalSelector);
  const cartState = useSelector((state: RootState) => state.cart as unknown);
  const totalPrice = useSelector(cartTotalPriceSelector);

  const cart: CartItem[] = Array.isArray(cartState)
    ? cartState
    : Array.isArray((cartState as {items?: CartItem[]})?.items)
    ? ((cartState as {items?: CartItem[]}).items ?? [])
    : Array.isArray((cartState as {cart?: CartItem[]})?.cart)
    ? ((cartState as {cart?: CartItem[]}).cart ?? [])
    : [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}>
        <PageContainer>
          <View style={styles.carts}>
            {cart.length > 0 ? (
              cart.map((item: CartItem, index: number) => {
                const productId = toNumberOrNull(item?.product_id ?? item?.id);
                const qty = toSafeNumber(item?.quantity, 0);
                const unitPrice = toSafeNumber(item?.selling_price, 0);
                const lineTotal = qty * unitPrice;

                return (
                  <View key={String(productId ?? index)}>
                    <View style={styles.cart}>
                      <View style={styles.cartLeft}>
                        <View style={styles.cartImage}>
                          {item?.images?.[0]?.img_url ? (
                            <Image
                              source={{uri: item.images[0].img_url}}
                              resizeMode="contain"
                              style={styles.productImage}
                            />
                          ) : (
                            <View style={styles.placeholderImage}>
                              <FontAwesome5
                                iconStyle="solid"
                                name="capsules"
                                color={colors.primaryBlue}
                                size={22}
                              />
                            </View>
                          )}
                        </View>

                        <View style={styles.cartTextContent}>
                          <Text style={styles.productName}>
                            {item?.product ?? 'Unnamed Product'}
                          </Text>

                          <Text style={styles.businessName}>
                            {item?.business ?? 'Unknown shop'}
                          </Text>

                          <Text style={styles.priceText}>
                            Tsh {formatNumber(lineTotal, 0, '.', ',')}
                          </Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.removeButton}
                        onPress={() => {
                          if (productId === null) {
                            return;
                          }
                          dispatch(removeItem(productId));
                        }}>
                        <Text style={styles.removeText}>Remove</Text>
                      </TouchableOpacity>

                      <View style={styles.quantityWrapper}>
                        <View style={styles.quantityBox}>
                          <TouchableOpacity
                            style={styles.decrementButton}
                            onPress={() => {
                              if (productId === null) {
                                return;
                              }
                              dispatch(decrement(productId));
                            }}>
                            <FontAwesome5
                              iconStyle="solid"
                              name="minus"
                              color={colors.black}
                              size={15}
                            />
                          </TouchableOpacity>

                          <View style={styles.quantityValueWrapper}>
                            <Text style={styles.quantityValue}>{qty}</Text>
                          </View>

                          <TouchableOpacity
                            style={styles.incrementButton}
                            onPress={() => {
                              if (productId === null) {
                                return;
                              }
                              dispatch(increment(productId));
                            }}>
                            <FontAwesome5
                              iconStyle="solid"
                              name="plus"
                              color={colors.black}
                              size={15}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>

                    <Divider />
                  </View>
                );
              })
            ) : (
              <View style={styles.noContent}>
                <Text style={styles.noText}>No Products found</Text>
              </View>
            )}
          </View>

          {cart.length > 0 ? (
            <View style={styles.checkoutContainer}>
              <View style={styles.totalRow}>
                <View style={styles.totalLabelWrapper}>
                  <Text style={styles.totalLabel}>TOTAL</Text>
                </View>

                <Text style={styles.totalValue}>
                  TSH {formatNumber(toSafeNumber(totalPrice, 0), 0, '.', ',')}
                </Text>
              </View>

              <View style={styles.checkoutButtonWrapper}>
                <Button
                  loading={false}
                  onPress={() => navigation.navigate('DeliveryInfo')}>
                  <ButtonText>{`CHECKOUT (${total})`}</ButtonText>
                </Button>
              </View>
            </View>
          ) : (
            <View />
          )}
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  carts: {
    margin: 15,
    marginBottom: 80,
  },
  cart: {
    paddingBottom: 15,
    paddingTop: 10,
    flexDirection: 'row',
    marginBottom: 10,
    justifyContent: 'space-between',
    backgroundColor: colors.white,
  },
  cartLeft: {
    flexDirection: 'row',
  },
  cartImage: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    width: 70,
    height: 70,
  },
  placeholderImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: '#F4F8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartTextContent: {
    marginLeft: 12,
    width: 100,
  },
  productName: {
    fontSize: 13,
    fontFamily: 'Poppins-Medium',
    color: colors.primaryBlue,
  },
  businessName: {
    fontSize: 13,
    fontFamily: 'Poppins-Medium',
    color: '#CFC6C6',
  },
  priceText: {
    fontSize: 13,
    fontFamily: 'Poppins-Medium',
    color: colors.black,
    fontWeight: 'bold',
  },
  removeButton: {
    marginTop: 21,
  },
  removeText: {
    color: colors.dangerRed,
  },
  quantityWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  quantityBox: {
    flexDirection: 'row',
    borderRadius: 20,
    borderColor: '#333333',
    borderWidth: 0.2,
    width: 75,
    height: 26,
    backgroundColor: '#fafafa',
  },
  decrementButton: {
    flex: 1,
    marginVertical: 5,
    marginLeft: 8,
  },
  incrementButton: {
    flex: 1,
    marginVertical: 5,
    alignItems: 'flex-end',
    marginRight: 8,
  },
  quantityValueWrapper: {
    margin: 3,
  },
  quantityValue: {
    fontSize: 14,
  },
  noContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  noText: {
    fontSize: 19,
  },
  checkoutContainer: {
    position: 'absolute',
    elevation: 4,
    bottom: 0,
    width: '100%',
    backgroundColor: colors.white,
    borderTopWidth: 0.1,
    borderTopColor: colors.darkGrey,
  },
  totalRow: {
    flexDirection: 'row',
    marginTop: 10,
    marginHorizontal: 15,
  },
  totalLabelWrapper: {
    flex: 1,
  },
  totalLabel: {
    fontSize: 15,
  },
  totalValue: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  checkoutButtonWrapper: {
    marginLeft: 15,
  },
});

export default CartDetails;