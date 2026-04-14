import React, {useEffect} from 'react';
import {View, Text, SafeAreaView, StyleSheet} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import {TouchableOpacity} from '@gorhom/bottom-sheet';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';

import {PageContainer} from '../../../components/PageContainer';
import {BasicView} from '../../../components/BasicView';
import {colors} from '../../../utils/colors';
import {getOrders, type Order} from '../OrdersSlice';
import {useAppDispatch, RootState} from '../../../app/store';

const NewOrders = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const user = useSelector((state: RootState) => state.user.user);
  const orders = useSelector((state: RootState) => state.orders.orders);

  useEffect(() => {
    if (user?.id) {
      dispatch(
        getOrders({
          businessId: null,
          userType: 'user',
          orderType: 'active',
          userId: user.id,
        }),
      );
    }
  }, [dispatch, user?.id]);

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <View style={styles.wrapper}>
              <BasicView>
                <View style={styles.headerWrap}>
                  <Text style={styles.textTitle}>Orders</Text>
                </View>

                {orders.map((order: Order) => (
                  <TouchableOpacity
                    style={styles.listView}
                    key={order.id}
                    onPress={() =>
                      navigation.navigate('Order Details', {
                        order,
                      })
                    }>
                    <View style={styles.firstList}>
                      <Text>#{order.order_id}</Text>
                      <Text>Amount: {order.amount}</Text>
                    </View>

                    <View style={styles.secondList}>
                      <Text>Created at: {order.order_created}</Text>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{order.order_status}</Text>
                      </View>
                    </View>

                    <Divider />
                  </TouchableOpacity>
                ))}
              </BasicView>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 50,
  },
  headerWrap: {
    marginTop: 10,
  },
  listView: {
    marginHorizontal: 5,
    marginVertical: 15,
  },
  firstList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  secondList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
  },
  badge: {
    backgroundColor: colors.successGreen,
    padding: 3,
    borderRadius: 5,
  },
  badgeText: {
    color: colors.white,
  },
  textTitle: {
    alignSelf: 'center',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

export default NewOrders;