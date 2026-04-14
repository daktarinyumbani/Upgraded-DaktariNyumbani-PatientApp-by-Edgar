import React, {useState} from 'react';
import {View, Text, StyleSheet, Image, TouchableOpacity} from 'react-native';
import {useSelector} from 'react-redux';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';

import {colors} from '../utils/colors';
import type {RootState} from '../app/store';
import {cartTotalPriceSelector} from '../../cart/cartSelectors';

type CartImage = {
  img_url?: string;
};

type CartItem = {
  id: number | string;
  product: string;
  business: string;
  quantity: number;
  selling_price: number;
  images?: CartImage[];
};

const OrderSummary = () => {
  const [open, setIsOpen] = useState(false);

  const openSummary = () => {
    setIsOpen(prev => !prev);
  };

  const cart = useSelector((state: RootState) => state.cart as CartItem[]);
  const totalPrice = useSelector(cartTotalPriceSelector);

  const formatAmount = (value: number) => {
    return Number(value || 0).toLocaleString();
  };

  return (
    <View style={styles.orderContainer}>
      <View style={styles.orderSummary}>
        <TouchableOpacity onPress={openSummary}>
          <View style={styles.header}>
            <Text style={styles.orderText}>Order Summary</Text>

            {open ? (
              <FontAwesome5
                name="chevron-up"
                iconStyle="solid"
                style={styles.summaryIcon}
                size={20}
                color={colors.black}
              />
            ) : (
              <FontAwesome5
                name="chevron-down"
                iconStyle="solid"
                style={styles.summaryIcon}
                size={20}
                color={colors.black}
              />
            )}
          </View>
        </TouchableOpacity>

        {open ? (
          <View style={styles.cartContent}>
            <View style={styles.carts}>
              {cart.map((item: CartItem) => (
                <View key={item.id}>
                  <View style={styles.cart}>
                    <View style={styles.cartImage}>
                      <Image
                        source={{uri: item?.images?.[0]?.img_url}}
                        resizeMode="contain"
                        style={styles.productImage}
                      />
                    </View>

                    <View style={styles.cartInfoWrapper}>
                      <View>
                        <Text style={styles.productName}>{item.product}</Text>
                        <Text style={styles.businessName}>{item.business}</Text>

                        <View>
                          <Text style={styles.quantityText}>
                            {item.quantity} piece(s) @ Tsh{' '}
                            {formatAmount(item.selling_price)}
                          </Text>

                          <Text style={styles.totalItemPrice}>
                            Tsh{' '}
                            {formatAmount(item.quantity * item.selling_price)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  <View style={styles.separator} />
                </View>
              ))}
            </View>

            <View style={styles.totalSummary}>
              <View style={styles.subTotal}>
                <Text style={styles.totalHeader}>SUB TOTAL</Text>
                <Text style={styles.summaryAmount}>
                  {formatAmount(totalPrice)}
                </Text>
              </View>

              <View style={styles.delivery}>
                <Text style={styles.totalHeader}>DELIVERY</Text>
                <Text style={styles.summaryAmount}>0.00</Text>
              </View>

              <View style={styles.separator} />

              <View style={styles.totalRow}>
                <Text style={styles.totalHeader}>TOTAL</Text>
                <Text style={styles.summaryAmount}>
                  {formatAmount(totalPrice)}
                </Text>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  orderContainer: {
    backgroundColor: '#fafafa',
  },
  orderSummary: {
    margin: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    backgroundColor: colors.white,
    borderRadius: 10,
  },
  orderText: {
    padding: 20,
    fontSize: 16,
  },
  summaryIcon: {
    padding: 20,
    alignSelf: 'flex-end',
    marginLeft: 45,
  },
  header: {
    flexDirection: 'row',
  },
  cartContent: {},
  carts: {
    marginBottom: 20,
    margin: 10,
  },
  cart: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  cartImage: {
    alignItems: 'center',
  },
  productImage: {
    width: 70,
    height: 120,
  },
  cartInfoWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15,
  },
  productName: {
    fontSize: 15,
    fontFamily: 'Poppins-Medium',
    color: colors.black,
  },
  businessName: {
    fontSize: 15,
    fontFamily: 'Poppins-Medium',
    color: '#CFC6C6',
  },
  quantityText: {
    fontSize: 10,
    color: colors.black,
  },
  totalItemPrice: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: colors.black,
    fontWeight: 'bold',
  },
  separator: {
    borderWidth: 1,
    backgroundColor: colors.darkGrey,
    marginVertical: 3,
  },
  totalSummary: {
    backgroundColor: colors.lightBlue,
    padding: 30,
  },
  subTotal: {
    flexDirection: 'row',
    marginBottom: 30,
    justifyContent: 'space-between',
  },
  delivery: {
    flexDirection: 'row',
    marginBottom: 30,
    justifyContent: 'space-between',
  },
  totalRow: {
    flexDirection: 'row',
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  totalHeader: {
    fontSize: 15,
  },
  summaryAmount: {
    alignSelf: 'flex-end',
    justifyContent: 'flex-end',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

export default OrderSummary;