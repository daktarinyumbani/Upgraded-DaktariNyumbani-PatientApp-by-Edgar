import React from 'react';
import {Dimensions, View, StyleSheet} from 'react-native';
import LottieView from 'lottie-react-native';
import {FontAwesome5} from '@react-native-vector-icons/fontawesome5';

import {colors} from '../utils/colors';
import TextView from './TextView';
import {globalStyles} from '../style/global';

const width = Dimensions.get('window').width;

const RequestStatusView = () => {
  const backgroundColor = colors.dullYellow;

  return (
    <View style={[styles.container, {backgroundColor}]}>
      <View style={styles.rowView}>
        <View style={styles.iconContainer}>
          <FontAwesome5
            name="user-md"
            iconStyle="solid"
            color={colors.white}
            size={20}
          />
        </View>

        <View>
          <LottieView
            style={styles.lottie}
            source={require('./../../assets/lottie/pulse-circle.json')}
            autoPlay
            loop
          />
        </View>
      </View>

      <View style={[styles.rowView, globalStyles.marginTop20]}>
        <View>
          <TextView
            type="semiBold"
            fontSize={18}
            color={colors.white}
            textTransform="capitalize">
            Dr. ABC DEF
          </TextView>

          <TextView
            type="regular"
            fontSize={14}
            color={colors.white}
            textTransform="capitalize">
            5km away
          </TextView>
        </View>

        <View>
          <View style={styles.pillView}>
            <TextView
              type="semiBold"
              fontSize={12}
              color={colors.white}
              textTransform="uppercase">
              Home Visit
            </TextView>
          </View>
        </View>
      </View>
    </View>
  );
};

export default RequestStatusView;

const styles = StyleSheet.create({
  container: {
    width,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  rowView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconContainer: {
    backgroundColor: colors.fadedWhite,
    width: 50,
    height: 50,
    borderRadius: 50,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillView: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: colors.fadedWhite,
    borderRadius: 8,
  },
  lottie: {
    width: 50,
    height: 50,
  },
});