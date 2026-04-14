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

type CartItem = {
  id: string | number;
  product_id: string | number;
  product: string;
  business: string;
  quantity: number;
  selling_price: number;
  images?: Array<{
    img_url?: string;
  }>;
};

const CartDetails = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const total = useSelector(cartTotalSelector);
  const cart = useSelector((state: RootState) => state.cart as CartItem[]);
  const totalPrice = useSelector(cartTotalPriceSelector);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <View style={styles.carts}>
            {cart.length > 0 ? (
              cart.map((item: CartItem) => (
                <View key={String(item.id)}>
                  <View style={styles.cart}>
                    <View style={styles.cartLeft}>
                      <View style={styles.cartImage}>
                        <Image
                          source={{uri: item?.images?.[0]?.img_url}}
                          resizeMode="contain"
                          style={styles.productImage}
                        />
                      </View>

                      <View style={styles.cartTextContent}>
                        <Text style={styles.productName}>{item.product}</Text>

                        <Text style={styles.businessName}>{item.business}</Text>

                        <Text style={styles.priceText}>
                          Tsh{' '}
                          {formatNumber(
                            item.quantity * item.selling_price,
                            0,
                            '.',
                            ',',
                          )}
                        </Text>
                      </View>
                    </View>

                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => dispatch(removeItem(item.product_id))}>
                      <Text style={styles.removeText}>Remove</Text>
                    </TouchableOpacity>

                    <View style={styles.quantityWrapper}>
                      <View style={styles.quantityBox}>
                        <TouchableOpacity
                          style={styles.decrementButton}
                          onPress={() => {
                            dispatch(decrement(item.id));
                          }}>
                          <FontAwesome5
                            iconStyle="solid"
                            name="minus"
                            color={colors.black}
                            size={15}
                          />
                        </TouchableOpacity>

                        <View style={styles.quantityValueWrapper}>
                          <Text style={styles.quantityValue}>
                            {item.quantity}
                          </Text>
                        </View>

                        <TouchableOpacity
                          style={styles.incrementButton}
                          onPress={() => {
                            dispatch(increment(item.product_id));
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
              ))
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
                  TSH {formatNumber(totalPrice, 0, '.', ',')}
                </Text>
              </View>

              <View style={styles.checkoutButtonWrapper}>
                <Button
                  loading={false}
                  onPress={() => navigation.navigate('DeliberyInfo')}>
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
  },
  productImage: {
    width: 70,
    height: 70,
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