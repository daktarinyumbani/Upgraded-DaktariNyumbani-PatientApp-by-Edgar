import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {Divider} from 'react-native-paper';
import {useSelector} from 'react-redux';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import Databoard from '../../components/Databoard';
import {colors} from '../../utils/colors';
import {useAppDispatch, RootState} from '../../app/store';
import {getNewOrders, getOrders, getPastOrders, type Order} from './OrdersSlice';

type OrderStatusItem = {
  status: string;
};

type OrderWithStatuses = Order & {
  order_statuses?: OrderStatusItem[];
};

const Orders = ({navigation}: any) => {
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);

  const newOrders = useSelector(
    (state: RootState) => (state.orders.newOrders ?? []) as OrderWithStatuses[],
  );
  const orders = useSelector(
    (state: RootState) => (state.orders.orders ?? []) as OrderWithStatuses[],
  );
  const pastOrders = useSelector(
    (state: RootState) => (state.orders.pastOrders ?? []) as OrderWithStatuses[],
  );
  const user = useSelector((state: RootState) => state.user.user);

  useEffect(() => {
    if (user?.business?.id) {
      dispatch(
        getNewOrders({
          businessId: user.business.id,
          userType: 'business',
          orderType: 'new',
          userId: null,
        }),
      );
    }
  }, [dispatch, user?.business?.id]);

  useEffect(() => {
    if (user?.business?.id) {
      dispatch(
        getPastOrders({
          businessId: user.business.id,
          userType: 'business',
          orderType: 'past',
          userId: null,
        }),
      );
    }
  }, [dispatch, user?.business?.id]);

  useEffect(() => {
    if (user?.business?.id) {
      dispatch(
        getOrders({
          businessId: user.business.id,
          userType: 'business',
          orderType: 'active',
          userId: null,
        }),
      );
    }
  }, [dispatch, user?.business?.id]);

  const callGetOrders = useCallback(async () => {
    if (!user?.business?.id) {
      return;
    }

    setRefreshing(true);

    try {
      await Promise.all([
        dispatch(
          getNewOrders({
            businessId: user.business.id,
            userType: 'business',
            orderType: 'new',
            userId: null,
          }),
        ).unwrap(),
        dispatch(
          getPastOrders({
            businessId: user.business.id,
            userType: 'business',
            orderType: 'past',
            userId: null,
          }),
        ).unwrap(),
        dispatch(
          getOrders({
            businessId: user.business.id,
            userType: 'business',
            orderType: 'active',
            userId: null,
          }),
        ).unwrap(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [dispatch, user?.business?.id]);

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const [sheetTitle, setSheetTitle] = useState('');

  const snapPoints = useMemo(() => ['25%', '70%'], []);

  const handlePresentModalPress = useCallback((title: string) => {
    setSheetTitle(title);
    bottomSheetModalRef.current?.present();
  }, []);

  const handleSheetChanges = useCallback((index: number) => {
    console.log('handleSheetChanges', index);
  }, []);

  return (
    <BottomSheetModalProvider>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          horizontal={false}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={callGetOrders} />
          }>
          <PageContainer>
            <BasicView>
              <View style={styles.dashboardRow}>
                <Databoard
                  mainTitle="New orders"
                  number={newOrders.length}
                  onPress={() => handlePresentModalPress('New orders')}
                  color={colors.primaryBlue}
                />

                <Databoard
                  mainTitle="Past orders"
                  number={pastOrders.length}
                  onPress={() =>
                    navigation.navigate('Past orders', {
                      orders: pastOrders,
                    })
                  }
                  color={colors.secondaryOrange}
                />
              </View>
            </BasicView>

            <BasicView>
              <View style={styles.headerWrap}>
                <Text style={styles.textTitle}>orders ({orders.length})</Text>
              </View>

              {orders.map((order: OrderWithStatuses) => (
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

        <View style={styles.container}>
          <BottomSheetModal
            ref={bottomSheetModalRef}
            index={1}
            snapPoints={snapPoints}
            onChange={handleSheetChanges}>
            <BottomSheetScrollView contentContainerStyle={styles.contentContainer}>
              <Text style={styles.title}>{sheetTitle}</Text>

              {newOrders.map((order: OrderWithStatuses, index: number) => (
                <TouchableOpacity
                  style={styles.listView}
                  key={order.id ?? `${order.order_id}-${index}`}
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
                      <Text style={styles.badgeText}>
                        {order.order_statuses?.[order.order_statuses.length - 1]
                          ?.status ?? order.order_status}
                      </Text>
                    </View>
                  </View>

                  <Divider />
                </TouchableOpacity>
              ))}
            </BottomSheetScrollView>
          </BottomSheetModal>
        </View>
      </SafeAreaView>
    </BottomSheetModalProvider>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  dashboardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 50,
  },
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
    backgroundColor: colors.successGreen,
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

export default Orders;