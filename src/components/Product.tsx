import React from 'react';
import {View, Text, TouchableOpacity, Image, StyleSheet} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import {useSelector} from 'react-redux';

import {colors} from '../utils/colors';
import {addToCart, decrement} from '../../cart/cartSlice';
import {useAppDispatch, type RootState} from '../app/store';

type ProductImageItem = {
  img_url?: string;
};

type ProductItem = {
  product_id: number | string;
  product?: string;
  quantity?: number;
  images?: ProductImageItem[];
  business?: string;
  selling_price?: number;
};

type ProductProps = {
  product: ProductItem;
  name?: string;
  img_url?: string;
  price?: number;
  onPress?: () => void;
};

const Product = ({product, name, img_url, price, onPress}: ProductProps) => {
  const cart = useSelector((state: RootState) => state.cart as ProductItem[]);
  const dispatch = useAppDispatch();

  const formatAmount = (value?: number) => {
    return Number(value || 0).toLocaleString();
  };

  const cartItem = cart.find(
    (item: ProductItem) => item.product_id === product.product_id,
  );

  const itemQuantity = cartItem?.quantity ?? 0;

  return (
    <View style={styles.product}>
      <TouchableOpacity onPress={onPress}>
        <View style={styles.imageWrapper}>
          <Image
            source={{uri: img_url}}
            resizeMode="cover"
            style={styles.productImage}
          />
        </View>

        <View style={styles.priceView}>
          <View style={styles.row}>
            <View style={styles.namePriceWrapper}>
              {name ? (
                <View style={styles.productContainer}>
                  <Text style={styles.productName}>{name}</Text>
                </View>
              ) : null}

              {price !== undefined ? (
                <Text style={styles.productPrice}>
                  Tsh {formatAmount(price)}
                </Text>
              ) : null}
            </View>
          </View>
        </View>
      </TouchableOpacity>

      <View style={styles.cartDiv}>
        <View style={styles.increDecrement}>
          <TouchableOpacity
            style={styles.minusButton}
            onPress={() => {
              dispatch(decrement(product.product_id));
            }}>
            <FontAwesome5 name="minus" iconStyle="solid" color={colors.black} size={16} />
          </TouchableOpacity>

          <View style={styles.qtyWrapper}>
            <Text>{itemQuantity}</Text>
          </View>

          <TouchableOpacity
            style={styles.plusButton}
            onPress={() => {
              dispatch(addToCart(product));
            }}>
            <FontAwesome5 name="plus" iconStyle="solid" color={colors.black} size={16} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  product: {
    width: 140,
    marginTop: 18,
    marginLeft: 18,
    backgroundColor: colors.alsoLightGrey,
    paddingBottom: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  imageWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  productImage: {
    width: 140,
    height: 120,
    borderRadius: 5,
  },
  priceView: {
    height: 50,
  },
  row: {
    flexDirection: 'row',
  },
  namePriceWrapper: {
    flex: 1,
  },
  productContainer: {
    width: 100,
  },
  productName: {
    justifyContent: 'flex-start',
    marginLeft: 8,
    fontFamily: 'Poppins-Medium',
    fontWeight: 'bold',
    fontSize: 14,
    marginTop: 4,
  },
  productPrice: {
    justifyContent: 'flex-start',
    marginLeft: 8,
    fontFamily: 'Poppins-Medium',
    fontWeight: 'bold',
    color: '#2b2b2b',
    marginTop: 4,
  },
  cartDiv: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  increDecrement: {
    width: 100,
    height: 30,
    borderWidth: 0.5,
    borderRadius: 25,
    marginLeft: 17,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  minusButton: {
    marginVertical: 8,
    marginLeft: 3,
  },
  qtyWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusButton: {
    marginVertical: 8,
    alignItems: 'flex-end',
    marginRight: 3,
  },
});

export default Product;