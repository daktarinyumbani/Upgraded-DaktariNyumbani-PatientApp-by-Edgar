import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '../utils/colors';
import {formatDate} from '../utils/utilts';

type ItemSelected = {
  status?: string;
  created_at?: string;
  buying_price?: number;
  selling_price?: number;
  remaining_qty?: number;
  qty?: number;
};

type MoreItemDetailProps = {
  itemSelected: ItemSelected;
};

const MoreItemDetail = ({itemSelected}: MoreItemDetailProps) => {
  const formatAmount = (value?: number) => {
    return Number(value || 0).toLocaleString();
  };

  const isInStock = itemSelected?.status === 'in stock';
  const remainingQty = Number(itemSelected?.remaining_qty || 0);
  const totalQty = Number(itemSelected?.qty || 0);
  const usedQty = totalQty - remainingQty;

  return (
    <View style={styles.container}>
      <View style={styles.mainDiv}>
        <Text style={styles.textTitle}>Source</Text>
        <Text style={styles.textDetails}>DAKTARI NYUMBANI</Text>
      </View>

      <View style={[styles.mainDiv, styles.rowBetween]}>
        <View style={styles.smallDiv}>
          <Text style={styles.textTitle}>Status</Text>
          <Text
            style={[
              styles.textDetails,
              isInStock ? styles.successText : styles.dangerText,
            ]}>
            {itemSelected?.status}
          </Text>
        </View>

        <View style={styles.smallDiv}>
          <Text style={styles.textTitle}>Date</Text>
          <Text style={styles.textDetails}>
            {formatDate(itemSelected?.created_at)}
          </Text>
        </View>
      </View>

      <View style={[styles.mainDiv, styles.rowBetween]}>
        <View style={styles.smallDiv}>
          <Text style={styles.textTitle}>Buying price</Text>
          <Text style={styles.textDetails}>
            {formatAmount(itemSelected?.buying_price)}
          </Text>
        </View>

        <View style={styles.smallDiv}>
          <Text style={styles.textTitle}>Selling price</Text>
          <Text style={styles.textDetails}>
            {formatAmount(itemSelected?.selling_price)}
          </Text>
        </View>
      </View>

      <View style={[styles.mainDiv, styles.rowBetween]}>
        <View style={styles.smallDiv}>
          <Text style={styles.textTitle}>Quantity</Text>
          <Text style={styles.textDetails}>{remainingQty}</Text>
        </View>

        <View style={styles.smallDiv}>
          <Text style={styles.textTitle}>Quantity used</Text>
          <Text style={styles.textDetails}>{usedQty}</Text>
        </View>

        <View style={styles.smallDiv}>
          <Text style={styles.textTitle}>Total quantity</Text>
          <Text style={styles.textDetails}>{totalQty}</Text>
        </View>
      </View>
    </View>
  );
};

export default MoreItemDetail;

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  mainDiv: {
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: colors.darkGrey,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  textTitle: {
    marginVertical: 5,
  },
  smallDiv: {},
  textDetails: {},
  successText: {
    color: colors.successGreen,
  },
  dangerText: {
    color: colors.dangerRed,
  },
});