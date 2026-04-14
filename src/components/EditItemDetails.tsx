import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

type ProductStock = {
  id?: number;
  banch?: string;
  qty?: number;
  remaining_qty?: number;
  created_at?: string;
  status?: string;
  date?: string;
  buying_price?: number;
  selling_price?: number;
  [key: string]: any;
};

type EditItemDetailsProps = {
  itemSelected: ProductStock | null;
};

const EditItemDetails = ({itemSelected}: EditItemDetailsProps) => {
  if (!itemSelected) {
    return (
      <View style={styles.wrapper}>
        <Text style={styles.emptyText}>No item selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Edit Item Details</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Banch:</Text>
        <Text style={styles.value}>{itemSelected.banch ?? '-'}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Quantity:</Text>
        <Text style={styles.value}>{itemSelected.qty ?? 0}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Remaining Qty:</Text>
        <Text style={styles.value}>{itemSelected.remaining_qty ?? 0}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Created At:</Text>
        <Text style={styles.value}>
          {itemSelected.created_at ?? itemSelected.date ?? '-'}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Status:</Text>
        <Text style={styles.value}>{itemSelected.status ?? '-'}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  row: {
    marginBottom: 10,
  },
  label: {
    fontWeight: '600',
  },
  value: {
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
  },
});

export default EditItemDetails;