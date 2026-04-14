import React, {useState} from 'react';
import {Dimensions, StyleSheet, View, Text, TouchableOpacity} from 'react-native';
import {colors} from '../utils/colors';

const width = Dimensions.get('window').width;

type CheckboxOption = {
  id: number | string;
  service: string;
  amount: number;
};

type CheckboxProps = {
  title: string;
  height?: number;
  options: CheckboxOption[];
};

const Checkbox = ({title, height = 30, options}: CheckboxProps) => {
  const [checkboxOptions, setCheckboxOptions] = useState<CheckboxOption[]>([]);

  const formatAmount = (value: number) => {
    return Number(value || 0).toLocaleString();
  };

  const pickOption = (selectedOption: CheckboxOption) => {
    const alreadySelected = checkboxOptions.some(
      option => option.id === selectedOption.id,
    );

    if (alreadySelected) {
      setCheckboxOptions(current =>
        current.filter(option => option.id !== selectedOption.id),
      );
      return;
    }

    setCheckboxOptions(current => [...current, selectedOption]);
  };

  const totalAmount = checkboxOptions.reduce(
    (total, option) => total + Number(option.amount || 0),
    0,
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.options}>
        {options.map(option => {
          const isSelected = checkboxOptions.some(
            selected => selected.id === option.id,
          );

          return (
            <View key={option.id} style={styles.option}>
              <TouchableOpacity
                style={[styles.checkBox, {height, width: height}]}
                onPress={() => pickOption(option)}>
                {isSelected ? <Text style={styles.check}>✔</Text> : null}
              </TouchableOpacity>

              <Text style={styles.optionName}>
                {option.service} {isSelected ? `(${formatAmount(option.amount)})` : ''}
              </Text>
            </View>
          );
        })}
      </View>

      {checkboxOptions.length > 0 ? (
        <View>
          <Text style={styles.total}>Total: {formatAmount(totalAmount)}</Text>
        </View>
      ) : null}
    </View>
  );
};

export default Checkbox;

const styles = StyleSheet.create({
  total: {
    color: colors.black,
    fontSize: 20,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: width - 50,
  },
  options: {
    alignSelf: 'flex-start',
    marginLeft: 50,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  option: {
    flexDirection: 'row',
    marginVertical: 10,
    alignItems: 'center',
  },
  checkBox: {
    borderWidth: 2,
    borderColor: 'green',
    marginRight: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionName: {
    textTransform: 'capitalize',
    fontSize: 14,
    flexShrink: 1,
  },
  check: {
    textAlign: 'center',
  },
});