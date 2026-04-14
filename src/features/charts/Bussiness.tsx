import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import Databoard from '../../components/Databoard';
import {colors} from '../../utils/colors';
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {Divider} from 'react-native-paper';
import {useAppDispatch, RootState} from '../../app/store';
import {useSelector} from 'react-redux';
import {getProducts} from '../products/ProductSlice';
import {getOrders} from '../orders/OrdersSlice';

type Props = {
  navigation: any;
};

type OrderItem = {
  id: string | number;
  order_id?: string | number;
  amount?: string | number;
  order_created?: string;
  order_status?: string;
};

type ProductItem = {
  product_id: number;
  available_qty?: number;
  product?: string;
  [key: string]: any;
};

const BusinessCharts = ({navigation}: Props) => {
  const dispatch = useAppDispatch();
  const [refreshing, setRefreshing] = useState(false);
  const [sheetTitle, setSheetTitle] = useState('');

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const products = useSelector(
    (state: RootState): ProductItem[] => state.products?.products ?? [],
  );

  const orders = useSelector(
    (state: RootState): OrderItem[] => state.orders?.orders ?? [],
  );

  const user = useSelector((state: RootState) => state.user?.user);

  const businessId = user?.business?.id;

  useEffect(() => {
    if (!businessId) {
      return;
    }

    dispatch(
      getOrders({
        businessId,
        userType: 'business',
        orderType: 'active',
        userId: null,
      }),
    );
  }, [businessId, dispatch]);

  useEffect(() => {
    if (!businessId) {
      return;
    }

    dispatch(getProducts({businessId}));
  }, [businessId, dispatch]);

  const callGetDashboard = useCallback(() => {
    if (!businessId) {
      return;
    }

    setRefreshing(true);

    Promise.all([
      dispatch(
        getOrders({
          businessId,
          userType: 'business',
          orderType: 'active',
          userId: null,
        }),
      ),
      dispatch(getProducts({businessId})),
    ]).finally(() => {
      setRefreshing(false);
    });
  }, [businessId, dispatch]);

  const snapPoints = useMemo(() => ['25%', '70%'], []);

  const handlePresentModalPress = useCallback((title: string) => {
    setSheetTitle(title);
    bottomSheetModalRef.current?.present();
  }, []);

  const handleSheetChanges = useCallback((index: number) => {
    console.log('handleSheetChanges', index);
  }, []);

  return (
    <>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          horizontal={false}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={callGetDashboard}
            />
          }>
          <PageContainer>
            <BasicView>
              <View style={styles.dashboardRow}>
                <Databoard
                  mainTitle="Orders"
                  number={orders.length}
                  onPress={() => handlePresentModalPress('Orders')}
                  color={colors.primaryBlue}
                />
                <Databoard
                  mainTitle="Products"
                  number={products.length}
                  onPress={() => handlePresentModalPress('Products')}
                  color={colors.secondaryOrange}
                />
              </View>
            </BasicView>
          </PageContainer>
        </ScrollView>
      </SafeAreaView>

      <BottomSheetModalProvider>
        <View style={styles.container}>
          <BottomSheetModal
            ref={bottomSheetModalRef}
            index={1}
            snapPoints={snapPoints}
            onChange={handleSheetChanges}>
            <BottomSheetScrollView
              contentContainerStyle={styles.contentContainer}>
              <Text style={styles.title}>{sheetTitle}</Text>

              {sheetTitle === '' ? null : sheetTitle === 'Orders' ? (
                <>
                  {orders.map((order: OrderItem) => (
                    <TouchableOpacity
                      style={styles.listView}
                      key={String(order.id)}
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
                            {order.order_status}
                          </Text>
                        </View>
                      </View>

                      <Divider />
                    </TouchableOpacity>
                  ))}
                </>
              ) : (
                <>
                  {products.map((product: ProductItem) => (
                    <TouchableOpacity key={String(product.product_id)}>
                      <View style={styles.listView}>
                        <View style={styles.productList}>
                          <Text>{product.product}</Text>
                          <Text>Qty: {product.available_qty}</Text>
                        </View>
                      </View>
                      <Divider />
                    </TouchableOpacity>
                  ))}
                </>
              )}
            </BottomSheetScrollView>
          </BottomSheetModal>
        </View>
      </BottomSheetModalProvider>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    margin: 10,
  },
  contentContainer: {
    marginHorizontal: 10,
  },
  dashboardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 50,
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
});

export default BusinessCharts;