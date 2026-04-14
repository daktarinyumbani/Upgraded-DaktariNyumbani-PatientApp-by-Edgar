import React, {useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  ToastAndroid,
  Linking,
} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';

import {PageContainer} from '../../components/PageContainer';
import {colors} from '../../utils/colors';
import {BasicView} from '../../components/BasicView';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import RatingModal from '../consultations/modals/RatingModal';
import {useAppDispatch, RootState} from '../../app/store';
import {orderAction, postRating, type Order} from './OrdersSlice';

type OrderProductItem = {
  order_id?: string | number;
  name: string;
  qty: string | number;
  price: string | number;
  [key: string]: any;
};

type OrderDetailsData = Order & {
  user?: string;
  phone?: string;
  instruction?: string;
  items?: OrderProductItem[];
};

type ReviewPayload = {
  comment: string;
  rating: string | number;
};

const formatAmount = (value: string | number) => {
  const numericValue = Number(value ?? 0);
  return Number.isNaN(numericValue) ? '0' : numericValue.toLocaleString();
};

const OrderDetails = ({navigation, route}: any) => {
  const [message, setMessage] = useState('');
  const [isModalVisible, setModalVisible] = useState(false);

  const dispatch = useAppDispatch();
  const {order}: {order: OrderDetailsData} = route.params;

  const user = useSelector((state: RootState) => state.user.user);

  const items = order?.items ?? [];

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  const setDisappearMessage = (value: string) => {
    setMessage(value);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const postReview = ({comment, rating}: ReviewPayload) => {
    toggleModal();

    dispatch(
      postRating({
        comment,
        rating: String(rating),
        order_id: String(order.order_id ?? order.id),
      }),
    )
      .unwrap()
      .then(result => {
        if (result.status) {
          ToastAndroid.show(
            'Review successfully received!',
            ToastAndroid.SHORT,
          );
        } else {
          setDisappearMessage('Unable to submit review. Please try again later.');
        }
      })
      .catch(error => {
        console.log('error');
        console.log(error);
        setDisappearMessage('Unable to submit review. Please try again later.');
      });
  };

  const actionOrder = (
    orderId: string | number,
    action: 'accept' | 'reject',
  ) => {
    const data = {
      action_type: action,
      order_id: Number(orderId),
      user_type: user?.business != null ? 'business' : 'user',
    };

    dispatch(orderAction(data))
      .unwrap()
      .then(result => {
        if (result.status) {
          ToastAndroid.show('Order updated successfully!', ToastAndroid.SHORT);

          navigation.navigate('ordersScreen', {
            screen: 'ordersScreen',
          });
        } else {
          setDisappearMessage(
            'Unable to process request. Please try again later.',
          );
        }
      })
      .catch(error => {
        console.log('error');
        console.log(error);
        setDisappearMessage('Unable to process request. Please try again later.');
      });
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <View style={styles.orderInfo}>
            <Text style={styles.orderNo}>
              Order #: {order?.order_id} ({order?.order_status})
            </Text>

            <View style={styles.infoRow}>
              <View>
                <Text>Customer:</Text>
                <Text>{order.user}</Text>
              </View>

              <View>
                <Text>Number:</Text>
                <Text
                  style={styles.phoneText}
                  onPress={() => {
                    if (order?.phone) {
                      Linking.openURL(`tel:${order.phone}`);
                    }
                  }}>
                  {order.phone}
                </Text>
              </View>
            </View>

            <View style={styles.instructionsRow}>
              <View>
                <Text>Instructions:</Text>
                <Text>{order.instruction}</Text>
              </View>
            </View>

            <Divider />

            {items.map((item: OrderProductItem, index: number) => (
              <View
                style={styles.contentItems}
                key={item.order_id ?? `${item.name}-${index}`}>
                <Text style={styles.itemText}>
                  {item.name} (x {item.qty})
                </Text>
                <Text style={styles.priceText}>
                  Tsh {formatAmount(Number(item.price) * Number(item.qty))}
                </Text>
              </View>
            ))}

            <View style={styles.charges}>
              <Text style={styles.subTotalText}>Delivery</Text>
              <Text style={styles.subTotalPrice}>Tsh 0.00</Text>
            </View>

            <Divider style={styles.dividerSpacing} />

            <View style={styles.total}>
              <Text style={styles.totalText}>Total</Text>
              <Text style={styles.totalPrice}>Tsh {formatAmount(order.amount)}</Text>
            </View>

            {user?.business !== null && order?.order_status === 'New order' ? (
              <View style={styles.btns}>
                <View style={[styles.btn, styles.acceptBtn]}>
                  <Text
                    style={styles.text}
                    onPress={() => actionOrder(order.id, 'accept')}>
                    Accept
                  </Text>
                </View>

                <View style={[styles.btn, styles.declineBtn]}>
                  <Text
                    style={styles.text}
                    onPress={() => actionOrder(order.id, 'reject')}>
                    Decline
                  </Text>
                </View>
              </View>
            ) : (
              <View />
            )}

            <View style={styles.border} />

            {user?.business == null && order?.order_status === 'New order' ? (
              <BasicView>
                <Button
                  onPress={toggleModal}
                  backgroundColor={colors.darkGrey}
                  height={55}
                  elevation={4}>
                  <ButtonText>Rate Service</ButtonText>
                </Button>
              </BasicView>
            ) : (
              <View />
            )}

            {!!message && <Text style={styles.messageText}>{message}</Text>}
          </View>
        </PageContainer>
      </ScrollView>

      <RatingModal
        cancel={toggleModal}
        confirm={postReview}
        visible={isModalVisible}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  border: {
    borderBottomWidth: 1,
    borderBottomColor: colors.alsoLightGrey,
  },
  btns: {
    marginTop: 15,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  text: {
    color: colors.white,
  },
  btn: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 5,
  },
  acceptBtn: {
    backgroundColor: colors.successGreen,
  },
  declineBtn: {
    backgroundColor: colors.dangerRed,
  },
  orderInfo: {
    marginVertical: 25,
    padding: 20,
    backgroundColor: colors.white,
    marginHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  instructionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  phoneText: {
    color: colors.primaryBlue,
  },
  contentItems: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  dividerSpacing: {
    marginTop: 10,
  },
  charges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  total: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  itemText: {
    color: colors.black,
    fontSize: 14,
    fontWeight: 'bold',
    width: 100,
  },
  priceText: {
    fontSize: 14,
    color: '#8a8a8a',
  },
  subTotalText: {
    fontSize: 14,
    width: 100,
    color: '#8a8a8a',
  },
  subTotalPrice: {
    color: '#545353',
    fontSize: 13,
  },
  totalText: {
    fontSize: 17,
    color: colors.secondaryOrange,
    fontWeight: 'bold',
  },
  totalPrice: {
    fontWeight: 'bold',
    fontSize: 16,
    color: colors.primaryBlue,
    padding: 3,
  },
  orderNo: {
    fontSize: 15,
    alignSelf: 'center',
    marginBottom: 15,
  },
  messageText: {
    color: colors.dangerRed,
    textAlign: 'center',
    marginTop: 12,
  },
});

export default OrderDetails;