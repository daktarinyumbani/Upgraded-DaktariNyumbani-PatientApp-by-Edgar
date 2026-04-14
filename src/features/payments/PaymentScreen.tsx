import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ToastAndroid,
} from 'react-native';
import React, {useState} from 'react';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import OrderSummary from '../../components/OrderSummary';
import Button from '../../components/Button';
import {colors} from '../../utils/colors';
import {ButtonText} from '../../components/ButtonText';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import {RootState, useAppDispatch} from '../../app/store';
import {useSelector} from 'react-redux';
import {placeOrder} from '../orders/OrdersSlice';
import {clear} from '../../../cart/cartSlice';

const PaymentScreen = ({route, navigation}: any) => {
  const {data} = route.params;

  const dispatch = useAppDispatch();
  const [message, setMessage] = useState<string>('');

  const {user} = useSelector((state: RootState) => state.user);
  const cart = useSelector((state: RootState) => state.cart);

  const setDisappearMessage = (value: string) => {
    setMessage(value);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const placeOrderFunc = () => {
    Alert.alert(
      'Confirm order?',
      'If you press confirm button, we will submit your order',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: () => {
            if (!user?.id) {
              setDisappearMessage('User not found. Please log in again.');
              return;
            }

            const newData = {
              user_id: user.id,
              order: cart,
              deliveryAddress: data?.deliveryAddress,
              phoneNumber: data?.phoneNumber,
              deliveryMethod: data?.deliveryMethod,
              deliveryInstruction: data?.deliveryInstruction,
              day: data?.day,
            };

            dispatch(placeOrder(newData))
              .unwrap()
              .then((result: any) => {
                if (result?.status) {
                  dispatch(clear());
                  navigation.popToTop();
                  ToastAndroid.show(
                    'Order created successfully!',
                    ToastAndroid.SHORT,
                  );
                } else {
                  setDisappearMessage(
                    result?.message ||
                      'Unable to process request. Please try again later.',
                  );
                }
              })
              .catch((error: any) => {
                console.log('placeOrder error:', error);
                setDisappearMessage(
                  'Unable to process request. Please try again later.',
                );
              });
          },
        },
      ],
    );
  };

  const getDate = (value: any) => {
    const date = new Date(value);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const getTime = (value: any) => {
    const date = new Date(value);
    return date.toLocaleTimeString('en-US');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <OrderSummary />
          </BasicView>

          <BasicView>
            <View style={styles.deliveryHeader}>
              <Text style={styles.deliverText}>Delivery information</Text>
            </View>

            <View style={styles.deliveryInfo}>
              <Text style={styles.titleText}>Retailer Info</Text>
              <View style={styles.address}>
                <View style={styles.sellerName}>
                  <Text style={styles.sellerNameText}>{data?.userName}</Text>
                  <View style={styles.styleCircle}>
                    <FontAwesome5
                      iconStyle="solid"
                      name="check"
                      size={22}
                      color={colors.white}
                    />
                  </View>
                </View>

                <View>
                  <Text style={styles.locationText}>Ubungo Kinondoni</Text>
                  <Text style={styles.locationText}>
                    Phone: {data?.phoneNumber}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.deliveryInfo}>
              <Text style={styles.titleText}>Delivery Address</Text>
              <View style={styles.address}>
                <View style={styles.sellerName}>
                  <Text style={styles.sellerNameText}>
                    {data?.deliveryMethod === 'office'
                      ? 'Delivery'
                      : 'Pick up from seller'}
                  </Text>
                  <View style={styles.styleCircle}>
                    <FontAwesome5
                      iconStyle="solid"
                      name="check"
                      size={22}
                      color={colors.white}
                    />
                  </View>
                </View>

                <View>
                  <Text style={styles.locationText}>
                    {data?.deliveryMethod === 'office'
                      ? data?.deliveryAddress
                      : ''}
                  </Text>
                  <Text style={styles.locationText}>
                    Dar es Salaam, Tanzania
                  </Text>
                  <Text style={styles.locationText}>
                    Instructions: {data?.deliveryInstruction}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.deliveryInfo}>
              <Text style={styles.titleText}>Delivery Time</Text>
              <View style={styles.address}>
                <View style={styles.sellerName}>
                  <Text style={styles.deliveryDateText}>
                    {getDate(data?.day)} {getTime(data?.day)}
                  </Text>
                  <View style={styles.styleCircle}>
                    <FontAwesome5
                      iconStyle="solid"
                      name="check"
                      size={22}
                      color={colors.white}
                    />
                  </View>
                </View>

                <View>
                  <Text style={styles.timeText}>Delivery time</Text>
                </View>

                <View>
                  <TouchableOpacity style={styles.btnChange}>
                    <Text style={styles.textChange}>Change</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {!!message && <Text style={styles.errorText}>{message}</Text>}

            <View style={styles.buttonWrapper}>
              <Button loading={false} onPress={placeOrderFunc}>
                <ButtonText>Place order</ButtonText>
              </Button>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  paymentMedthod: {
    margin: 15,
  },
  chooseText: {
    fontSize: 17,
    marginBottom: 30,
  },
  deliveryHeader: {
    marginHorizontal: 15,
  },
  deliverText: {
    fontSize: 17,
    marginHorizontal: 5,
    marginBottom: 10,
  },
  deliveryInfo: {
    marginHorizontal: 10,
    backgroundColor: '#fafafa',
  },
  address: {
    margin: 15,
    backgroundColor: colors.white,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderRadius: 10,
  },
  sellerName: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sellerNameText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  deliveryDateText: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  titleText: {
    marginHorizontal: 15,
    fontSize: 17,
    marginTop: 5,
  },
  styleCircle: {
    height: 25,
    width: 25,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: colors.successGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    backgroundColor: colors.successGreen,
    shadowColor: '#6bc951',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 10,
  },
  locationText: {
    fontSize: 14,
    marginVertical: 8,
  },
  btnChange: {
    backgroundColor: colors.primaryBlue,
    padding: 5,
    borderRadius: 20,
    marginTop: 15,
    width: '35%',
    alignItems: 'center',
  },
  textChange: {
    color: colors.white,
    fontSize: 14,
  },
  timeText: {
    fontSize: 14,
    marginVertical: 8,
    color: colors.primaryBlue,
  },
  errorText: {
    color: 'red',
    marginHorizontal: 15,
    marginTop: 10,
  },
  buttonWrapper: {
    marginVertical: '7%',
  },
});

export default PaymentScreen;