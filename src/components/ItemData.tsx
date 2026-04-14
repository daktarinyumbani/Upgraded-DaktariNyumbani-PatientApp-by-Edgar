import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {colors} from '../utils/colors';
import {formatDate} from '../utils/utilts';

type ProductStock = {
  id: number;
  banch: string;
  qty: number;
  remaining_qty: number;
  created_at: string;
  status?: string;
  date?: string;
};

type ItemDataProps = {
  banch: string;
  qty: number;
  date: string;
  item: ProductStock;
  stock: string;
  getSelectedItem: (item: ProductStock) => void;
  getActionType: (type: string) => void;
  onPressMore: () => void;
  onPressEdit: () => void;
  onPressDelete: () => void;
};

const ItemData = ({
  banch,
  qty,
  date,
  item,
  stock,
  getSelectedItem,
  getActionType,
  onPressMore,
  onPressEdit,
  onPressDelete,
}: ItemDataProps) => {
  const isInStock = stock.toLowerCase() === 'in stock';
  const canDelete = item.qty === item.remaining_qty;

  return (
    <TouchableOpacity style={styles.touchability} onPress={() => {}}>
      <View>
        <Text>{banch}</Text>
      </View>

      <View>
        <Text>{qty}</Text>
      </View>

      <View>
        <FontAwesome5
          name={isInStock ? 'check' : 'times'}
          iconStyle="solid"
          size={20}
          color={isInStock ? colors.successGreen : colors.dangerRed}
        />
      </View>

      <View>
        <Text>{formatDate(date)}</Text>
      </View>

      <Menu>
        <MenuTrigger>
          <FontAwesome5
            name="ellipsis-v"
            iconStyle="solid"
            size={20}
            color={colors.black}
            style={styles.menuIcon}
          />
        </MenuTrigger>

        <MenuOptions>
          <MenuOption
            onSelect={() => {
              getActionType('view');
              getSelectedItem(item);
              onPressMore();
            }}
            customStyles={optionStyles}>
            <Text style={styles.moreText}>More</Text>
          </MenuOption>

          <MenuOption
            onSelect={() => {
              getActionType('edit');
              getSelectedItem(item);
              onPressEdit();
            }}
            customStyles={optionStyles}>
            <Text style={styles.editText}>Edit</Text>
          </MenuOption>

          {canDelete ? (
            <MenuOption
              onSelect={() => {
                getSelectedItem(item);
                onPressDelete();
              }}
              customStyles={optionStyles}>
              <Text style={styles.deleteText}>Delete</Text>
            </MenuOption>
          ) : (
            <View />
          )}
        </MenuOptions>
      </Menu>
    </TouchableOpacity>
  );
};

export default ItemData;

const optionStyles = {
  optionWrapper: {
    margin: 10,
    borderBottomWidth: 0.5,
    borderColor: colors.darkGrey,
  },
};

const styles = StyleSheet.create({
  touchability: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: colors.grey,
    paddingVertical: 20,
  },
  menuIcon: {
    padding: 10,
  },
  moreText: {
    color: colors.successGreen,
  },
  editText: {
    color: colors.primaryBlue,
  },
  deleteText: {
    color: colors.dangerRed,
  },
});