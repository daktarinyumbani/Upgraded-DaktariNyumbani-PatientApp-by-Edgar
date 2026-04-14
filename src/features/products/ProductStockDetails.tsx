import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  ToastAndroid,
  RefreshControl,
} from 'react-native';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetModalProvider,
} from '@gorhom/bottom-sheet';
import {useSelector} from 'react-redux';

import {colors} from '../../utils/colors';
import ItemData from '../../components/ItemData';
import ActionLoader from '../../components/ActionLoader';
import MoreItemDetail from '../../components/MoreItemDetails';
import EditItemDetails from '../../components/EditItemDetails';
import {RootState, useAppDispatch} from '../../app/store';
import {deleteProductStock, getProductStocks} from './ProductSlice';

type ProductStock = {
  id: number;
  banch: string;
  qty: number;
  remaining_qty: number;
  created_at: string;
  status?: string;
  date?: string;
  [key: string]: any;
};

const ProductStockDetails = ({route}: any) => {
  const {item} = route.params;
  const dispatch = useAppDispatch();

  const [refreshing, setRefreshing] = useState(false);
  const [itemSelected, setItemSelected] = useState<ProductStock | null>(null);
  const [action, setAction] = useState<string | null>(null);

  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['25%', '80%'], []);

  const {loading, productStocks} = useSelector(
    (state: RootState) => state.products,
  );

  const {user} = useSelector((state: RootState) => state.user);

  const businessId = user?.business?.id;
  const productId = item?.product_id;

  useEffect(() => {
    if (!businessId || !productId) {
      return;
    }

    dispatch(
      getProductStocks({
        businessId,
        productId,
      }),
    );
  }, [dispatch, businessId, productId]);

  const handlePresentModalPress = useCallback(() => {
    bottomSheetModalRef.current?.present();
  }, []);

  const handleSheetChanges = useCallback((_index: number) => {}, []);

  const callGetStocks = useCallback(() => {
    if (!businessId || !productId) {
      setRefreshing(false);
      return;
    }

    setRefreshing(true);

    dispatch(
      getProductStocks({
        businessId,
        productId,
      }),
    )
      .unwrap()
      .then((_result) => {
        setRefreshing(false);
      })
      .catch(() => {
        setRefreshing(false);
      });
  }, [dispatch, businessId, productId]);

  const comFirmAlert = () => {
    Alert.alert(
      `Do you want to delete #${itemSelected?.banch} item?`,
      'If you press confirm button, You will delete this data',
      [
        {
          text: 'Confirm',
          onPress: () => {
            if (itemSelected?.id == null) {
              return;
            }

            dispatch(deleteProductStock({stockId: itemSelected.id}))
              .unwrap()
              .then((result) => {
                if (result.status) {
                  ToastAndroid.show(
                    'successfuly deleted!',
                    ToastAndroid.SHORT,
                  );

                  callGetStocks();
                } else {
                  ToastAndroid.show(
                    'Unable to process request. Please try again later.',
                    ToastAndroid.SHORT,
                  );
                }
              })
              .catch((rejectedValueOrSerializedError) => {
                console.log('error');
                console.log(rejectedValueOrSerializedError);
              });
          },
        },
        {
          text: 'Cancel',
          onPress: () => {},
        },
      ],
    );
  };

  const getSelectedItem = (selectedItem: ProductStock) => {
    setItemSelected(selectedItem);
  };

  const getActionType = (actionType: string) => {
    setAction(actionType);
  };

  return (
    <View>
      <ScrollView
        style={styles.wrapper}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={callGetStocks} />
        }>
        <View>
          {loading ? (
            <ActionLoader action="delete" text="Deleting please wait" />
          ) : (
            <View />
          )}

          <View style={styles.headerRow}>
            <View>
              <Text>Bunch#</Text>
            </View>
            <View>
              <Text>Qty</Text>
            </View>
            <View>
              <Text>Stock</Text>
            </View>
            <View>
              <Text>Date</Text>
            </View>
            <View>
              <Text>Action</Text>
            </View>
          </View>

          {!loading ? (
            productStocks?.length > 0 ? (
              (productStocks as ProductStock[]).map((itemD) => (
               <ItemData
  item={itemD}
  key={itemD.id}
  banch={itemD.banch}
  qty={itemD.qty}
  stock={itemD.status ?? ''}
  getSelectedItem={getSelectedItem}
  getActionType={getActionType}
  date={itemD.date ?? itemD.created_at}
  onPressDelete={comFirmAlert}
  onPressEdit={handlePresentModalPress}
  onPressMore={handlePresentModalPress}
/>
              ))
            ) : (
              <View>
                <Text>No results found</Text>
              </View>
            )
          ) : (
            <View>
              <Text>Loading</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <BottomSheetModalProvider>
        <View style={styles.container}>
          <BottomSheetModal
            ref={bottomSheetModalRef}
            index={1}
            snapPoints={snapPoints}
            onChange={handleSheetChanges}>
            <BottomSheetScrollView
              contentContainerStyle={styles.contentContainer}>
              <Text style={styles.title}>
                {action === 'view'
                  ? `Details for banch #${itemSelected?.banch}`
                  : `Edit item #${itemSelected?.banch}`}
              </Text>

              {itemSelected && action === 'view' ? (
                <MoreItemDetail itemSelected={itemSelected} />
              ) : (
                <EditItemDetails itemSelected={itemSelected} />
              )}
            </BottomSheetScrollView>
          </BottomSheetModal>
        </View>
      </BottomSheetModalProvider>
    </View>
  );
};

export default ProductStockDetails;

const styles = StyleSheet.create({
  wrapper: {
    height: '100%',
  },
  container: {
    margin: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    borderBottomWidth: 1,
    borderColor: colors.black,
  },
  action: {
    margin: 10,
    borderBottomWidth: 0.5,
    borderColor: colors.darkGrey,
  },
  actionText: {
    margin: 7,
  },
  contentContainer: {
    marginHorizontal: 10,
  },
  title: {
    alignSelf: 'center',
    fontSize: 15,
    fontWeight: 'bold',
  },
  item: {
    margin: 5,
  },
  textTitle: {
    fontSize: 15,
    marginVertical: 2,
  },
  mainDiv: {
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: colors.darkGrey,
  },
});