import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';
import {colors} from '../utils/colors';

type FloatCartProps = {
  onPress: () => void;
  cart: number | string;
};

const FloatCart = ({onPress, cart}: FloatCartProps) => {
  return (
    <View style={styles.floatBtnContainer}>
      <TouchableOpacity
        activeOpacity={0.5}
        onPress={onPress}
        style={styles.touchableOpacityStyles}>
        <View style={styles.cartBadge}>
          <Text style={styles.badgeText}>{cart}</Text>
        </View>

        <FontAwesome5
          name="shopping-cart"
          iconStyle="solid"
          color={colors.black}
          size={40}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  floatBtnContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchableOpacityStyles: {
    position: 'absolute',
    width: 70,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
    right: 30,
    bottom: 30,
    zIndex: 5000,
    backgroundColor: colors.lightGrey,
    borderRadius: 70,
  },
  cartBadge: {
    position: 'absolute',
    top: -8,
    left: 10,
    borderRadius: 30,
    backgroundColor: colors.dangerRed,
    minWidth: 24,
    minHeight: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: colors.white,
    padding: 4,
    fontSize: 12,
    fontWeight: '700',
  },
});

export default FloatCart;