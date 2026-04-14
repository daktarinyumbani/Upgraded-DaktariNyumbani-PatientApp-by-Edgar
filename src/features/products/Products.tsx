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
import {useSelector} from 'react-redux';
import {
  BottomSheetModal,
  BottomSheetModalProvider,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import {Divider} from 'react-native-paper';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import Databoard from '../../components/Databoard';
import FloatBtn from '../../components/FloatBtn';
import ListItem from '../../components/list/ListItem';
import {colors} from '../../utils/colors';
import {RootState, useAppDispatch} from '../../app/store';
import {getMostRequested, getOutOfStocks, getProducts} from './ProductSlice';

const Products = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const [modalData, setModalData] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [sheetTitle, setSheetTitle] = useState('');

  const {products, mostRequestedProducts, outOfStocks} = useSelector(
    (state: RootState) => state.products,
  );

  const {user} = useSelector((state: RootState) => state.user);

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);

  const snapPoints = useMemo(() => ['25%', '70%'], []);

  useEffect(() => {
    dispatch(getMostRequested({businessId: user?.business?.id}));
  }, [dispatch, user?.business?.id]);

  useEffect(() => {
    dispatch(getOutOfStocks({businessId: user?.business?.id}));
  }, [dispatch, user?.business?.id]);

  useEffect(() => {
    dispatch(getProducts({businessId: user?.business?.id}));
  }, [dispatch, user?.business?.id]);

  const callGetProduct = useCallback(() => {
    setRefreshing(true);

    dispatch(getMostRequested({businessId: user?.business?.id}));
    dispatch(getOutOfStocks({businessId: user?.business?.id}));
    dispatch(getProducts({businessId: user?.business?.id}))
      .unwrap()
      .then(_result => {
        setRefreshing(false);
      })
      .catch(() => {
        setRefreshing(false);
      });
  }, [dispatch, user?.business?.id]);

  const handlePresentModalPress = useCallback((title: string, data: any[]) => {
    setSheetTitle(title);
    setModalData(data ?? []);
    bottomSheetModalRef.current?.present();
  }, []);

  const handleSheetChanges = useCallback((_index: number) => {}, []);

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
              onRefresh={callGetProduct}
            />
          }>
          <PageContainer>
            <BasicView>
              <View style={styles.dashboardRow}>
                <Databoard
                  mainTitle="Most requested products"
                  number={mostRequestedProducts?.length}
                  onPress={() =>
                    handlePresentModalPress(
                      'Most requested packages',
                      mostRequestedProducts ?? [],
                    )
                  }
                  color={colors.primaryBlue}
                />
                <Databoard
                  mainTitle="Out of stocks products"
                  number={outOfStocks?.length}
                  onPress={() =>
                    handlePresentModalPress(
                      'Out of stocks products',
                      outOfStocks ?? [],
                    )
                  }
                  color={colors.secondaryOrange}
                />
              </View>
            </BasicView>

            <BasicView>
              <View style={styles.productsSection}>
                <Text style={styles.textTitle}>
                  All products({products?.length})
                </Text>

                {products?.map((product: any) => (
                  <ListItem
                    key={product.id}
                    avatarName={product.product}
                    title={`${product.product} (${product.generic_name})`}
                    description={` Qty: ${product.available_qty}`}
                    onPress={() =>
                      navigation.navigate('Product stocks', {
                        item: product,
                      })
                    }
                  />
                ))}
              </View>
            </BasicView>
          </PageContainer>
        </ScrollView>

        <FloatBtn
          onPress={() => {
            navigation.navigate('Add product');
          }}
          iconType="ios-add-outline"
        />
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

              {modalData?.map((product: any) => (
                <TouchableOpacity key={product?.id}>
                  <View style={styles.listView}>
                    <View style={styles.productList}>
                      <Text>{`${product.product} (${product.generic_name})`}</Text>
                    </View>
                  </View>
                  <Divider />
                </TouchableOpacity>
              ))}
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
  dashboardRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 50,
  },
  productsSection: {
    marginTop: 10,
  },
  textTitle: {
    alignSelf: 'center',
    margin: 10,
    fontSize: 15,
    fontWeight: 'bold',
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
});

export default Products;