import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';
import {getPastOrders, type Order} from './OrdersSlice';
import {useAppDispatch, RootState} from '../../app/store';

const PastOrders = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);

  const orders = useSelector(
    (state: RootState) => (state.orders.pastOrders ?? []) as Order[],
  );

  const user = useSelector((state: RootState) => state.user.user);

  const callGetPastOrders = useCallback(() => {
    if (!user?.business?.id) {
      return;
    }

    setRefreshing(true);

    dispatch(
      getPastOrders({
        businessId: user.business.id,
        userType: 'business',
        orderType: 'past',
        userId: null,
      }),
    )
      .unwrap()
      .finally(() => {
        setRefreshing(false);
      });
  }, [dispatch, user?.business?.id]);

  useEffect(() => {
    if (!user?.business?.id) {
      return;
    }

    dispatch(
      getPastOrders({
        businessId: user.business.id,
        userType: 'business',
        orderType: 'past',
        userId: null,
      }),
    );
  }, [dispatch, user?.business?.id]);

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={callGetPastOrders} />
        }>
        <PageContainer>
          <BasicView>
            <View style={styles.headerWrap}>
              <Text style={globalStyles.mediumHeading}>Past orders</Text>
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