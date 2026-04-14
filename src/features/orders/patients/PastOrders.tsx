import React, {useEffect} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';

import {PageContainer} from '../../../components/PageContainer';
import {BasicView} from '../../../components/BasicView';
import {globalStyles} from '../../../style/global';
import {colors} from '../../../utils/colors';
import {getPastOrders} from '../OrdersSlice';
import {useAppDispatch, RootState} from '../../../app/store';

type PastOrderItem = {
  id: string | number;
  order_id?: string | number;
  amount: string | number;
  order_created?: string;
  order_status?: string;
  [key: string]: any;
};

const PastOrders = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const orders = useSelector(
    (state: RootState) => (state.orders.pastOrders ?? []) as PastOrderItem[],
  );

  useEffect(() => {
    dispatch(
      getPastOrders({
        businessId: null,
        userType: 'user',
        orderType: 'past',
        userId: null,
      }),
    );
  }, [dispatch]);

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <View style={styles.headerWrap}>
              <Text style={globalStyles.mediumHeading}>Past orders</Text>
            </View>

            {orders.map((order: PastOrderItem) => (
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
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headerWrap: {
    marginTop: 10,
  },
  container: {
    margin: 10,
  },
  contentContainer: {
    marginHorizontal: 10,
  },
  title: {
    alignSelf: 'center',
    fontSize: 15,
    fontWeight: 'bold',
  },
  listView: {
    marginHorizontal: 5,
    marginVertical: 15,
  },
  firstList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  productList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
  },
  secondList: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
  },
  badge: {
    backgroundColor: colors.dangerRed,
    padding: 3,
    borderRadius: 5,
  },
  badgeText: {
    color: colors.white,
  },
  textTitle: {
    alignSelf: 'center',
    margin: 10,
    fontSize: 15,
    fontWeight: 'bold',
  },
});

export default PastOrders;