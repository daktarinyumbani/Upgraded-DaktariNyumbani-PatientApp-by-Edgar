import React, {useEffect} from 'react';
import {
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';
import {useSelector} from 'react-redux';
import {PageContainer} from '../../components/PageContainer';
import {globalStyles} from '../../style/global';
import {BasicView} from '../../components/BasicView';
import FloatCart from '../../components/FloatCart';
import Product from '../../components/Product';
import {cartTotalSelector} from '../../../cart/cartSelectors';
import {RootState, useAppDispatch} from '../../app/store';
import {getProducts} from '../products/ProductSlice';
import {colors} from '../../utils/colors';

const PharmShop = ({route, navigation}: any) => {
  const total = useSelector(cartTotalSelector);
  const dispatch = useAppDispatch();

  const {shop} = route.params;

  const {products} = useSelector((state: RootState) => state.products);

  useEffect(() => {
    dispatch(getProducts({businessId: shop.id}));
  }, [dispatch, shop.id]);

  const handleDirection = () => {
    Linking.openURL(`geo:${shop.latitude},${shop.longitude}`);
  };

  return (
    <>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          horizontal={false}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled">
          <PageContainer>
            <BasicView style={styles.headerRow}>
              <Text style={[globalStyles.mediumHeading, styles.shopTitle]}>
                {shop?.name}
              </Text>

              <TouchableOpacity
                onPress={handleDirection}
                style={styles.directionButton}>
                <Text style={styles.directionButtonText}>Direction</Text>
              </TouchableOpacity>
            </BasicView>

            <BasicView style={styles.productsWrap}>
              {products?.map((product: any) => (
                <Product
                  key={product?.prduct_id ?? product?.id}
                  onPress={() => {
                    navigation.navigate('ProductDetails', {
                      product,
                    });
                  }}
                  name={product?.product}
                  price={product?.selling_price}
                  img_url={product?.images?.[0]?.img_url}
                  product={product}
                />
              ))}
            </BasicView>
          </PageContainer>
        </ScrollView>
      </SafeAreaView>

      <FloatCart
        cart={total}
        onPress={() => navigation.navigate('CartDetails')}
      />
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shopTitle: {
    fontSize: 23,
  },
  directionButton: {
    backgroundColor: colors.darkGrey,
    marginTop: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  directionButtonText: {
    color: colors.white,
  },
  productsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
});

export default PharmShop;