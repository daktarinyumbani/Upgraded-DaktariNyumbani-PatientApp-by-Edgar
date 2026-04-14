import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  TextInput,
} from 'react-native';
import {colors} from '../utils/colors';

type RadioItem = {
  id: string | number;
  name: string;
  img_url?: string;
};

type RadioButtonProps = {
  radioArray: RadioItem[];
  image?: boolean;
  title: string;
  setRadioValue: (value: string | number) => void;
  radioValue: string | number;
  showInput?: boolean;
  paymentNumber: string;
  setPaymentNumber: (value: string) => void;
};

const RadioButton = ({
  radioArray,
  image = false,
  title,
  setRadioValue,
  radioValue,
  showInput = false,
  paymentNumber,
  setPaymentNumber,
}: RadioButtonProps) => {
  const handleRadioPress = (res: RadioItem) => {
    setRadioValue(res.id);
  };

  return (
    <View style={styles.outerContainer}>
      <Text style={styles.chooseText}>{title}</Text>

      {radioArray.map((res: RadioItem) => (
        <View key={String(res.id)} style={styles.itemWrapper}>
          <View style={styles.container}>
            <TouchableOpacity
              style={styles.radioCircle}
              onPress={() => handleRadioPress(res)}>
              {radioValue === res.id ? <View style={styles.selectedRb} /> : null}
            </TouchableOpacity>

            <View>
              <Text style={styles.radioText}>{res.name}</Text>
            </View>

            <View style={styles.imageWrapper}>
              {image && res.img_url ? (
                <Image
                  source={{uri: res.img_url}}
                  resizeMode="contain"
                  style={styles.paymentImage}
                />
              ) : null}
            </View>
          </View>

          {showInput &&
          radioValue === res.id &&
          !['4', '5'].includes(String(res.id)) ? (
            <TextInput
              placeholder={`${res.name} number`}
              keyboardType="numeric"
              style={styles.inputField}
              value={paymentNumber}
              onChangeText={setPaymentNumber}
            />
          ) : null}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    marginHorizontal: 5,
  },
  itemWrapper: {
    marginBottom: 10,
  },
  container: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  chooseText: {
    fontSize: 17,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  radioText: {
    fontSize: 16,
    color: colors.black,
  },
  radioCircle: {
    height: 20,
    width: 20,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#616161',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 50,
    backgroundColor: '#616161',
  },
  imageWrapper: {
    flex: 1,
    alignContent: 'flex-end',
    marginLeft: 50,
  },
  paymentImage: {
    width: 35,
    height: 35,
  },
  inputField: {
    marginLeft: 10,
    borderWidth: 1,
    borderColor: colors.black,
    paddingHorizontal: 10,
  },
});

export default RadioButton;