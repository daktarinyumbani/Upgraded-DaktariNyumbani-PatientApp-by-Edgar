import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  ToastAndroid,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import {useSelector} from 'react-redux';
import DropDownPicker from 'react-native-dropdown-picker';
import {Controller, useForm} from 'react-hook-form';

import {globalStyles} from '../../style/global';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import {TextInputField} from '../../components/TextInputField';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import TextView from '../../components/TextView';
import {RootState, useAppDispatch} from '../../app/store';
import {createProduct, getAllProducts} from './ProductSlice';
import {colors} from '../../utils/colors';

const AddProduct = ({navigation}: any) => {
  const {loading: productLoading, allProducts} = useSelector(
    (state: RootState) => state.products,
  );

  const {user} = useSelector((state: RootState) => state.user);

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [items, setItems] = useState<{value: any; label: string}[]>([]);
  const [message, setMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const dispatch = useAppDispatch();

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {
      qty: '',
      buying_price: '',
      selling_price: '',
    },
  });

  useEffect(() => {
    dispatch(getAllProducts());
  }, [dispatch]);

  useEffect(() => {
    if (allProducts) {
      const newItems: {value: any; label: string}[] = [];
      allProducts.forEach((product: any) => {
        newItems.push({
          value: product.id,
          label: `${product?.brand?.name}(${product?.generic?.name})`,
        });
      });
      setItems(newItems);
    }
  }, [allProducts]);

  const setDisappearMessage = (text: string) => {
    setMessage(text);

    setTimeout(() => {
      setMessage('Successful created');
    }, 5000);
  };

  const addProduct = (data: any) => {
    dispatch(createProduct(data))
      .unwrap()
      .then(_result => {
        ToastAndroid.show('Product created successfuly!', ToastAndroid.SHORT);
        navigation.navigate('ProductsScreen', {
          screen: 'ProductsScreen',
        });
      })
      .catch(rejectedValueOrSerializedError => {
        setDisappearMessage(
          'Unable to process request. Please try again later.',
        );
        console.log('error');
        console.log(rejectedValueOrSerializedError);
      });
  };

 const onSubmit = async (data: any) => {
  if (!user?.business?.id) {
    setDisappearMessage('Business information is missing.');
    return;
  }

  if (!value) {
    setDisappearMessage('Please choose a product.');
    return;
  }

  data.product_id = value;
  data.business_id = user.business.id;

  addProduct(data);
};

  const callGetProductsName = React.useCallback(() => {
    setRefreshing(true);

    dispatch(getAllProducts())
      .unwrap()
      .then(() => {
        setRefreshing(false);
      })
      .catch(() => {
        setRefreshing(false);
      });
  }, [dispatch]);

  return (
    <SafeAreaView>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={callGetProductsName}
          />
        }>
        <Container>
          <View style={globalStyles.centerView} />
          <View>
            <Text style={globalStyles.mediumHeading}>Add Product</Text>
          </View>

          <View>
            <BasicView style={globalStyles.centerView}>
              <TextView fontSize={12} color={colors.dangerRed}>
                {message}
              </TextView>
            </BasicView>

            <BasicView>
              <View style={styles.dropdownWrapper}>
                <Text
                  style={[
                    globalStyles.inputFieldTitle,
                    globalStyles.marginTop20,
                  ]}>
                  Choose product
                </Text>

                <DropDownPicker
                  open={open}
                  placeholder="Select Product"
                  listMode="SCROLLVIEW"
                  value={value}
                  items={items}
                  setOpen={setOpen}
                  setValue={setValue}
                  setItems={setItems}
                />
              </View>
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Quantity
              </Text>

              <Controller
                control={control}
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter Quantity"
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
                name="qty"
              />

              {errors.qty && (
                <Text style={globalStyles.errorMessage}>
                  Quantity is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Buying price
              </Text>

              <Controller
                control={control}
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter buying price"
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
                name="buying_price"
              />

              {errors.buying_price && (
                <Text style={globalStyles.errorMessage}>
                  Buying price is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Selling price
              </Text>

              <Controller
                control={control}
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter selling price"
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
                name="selling_price"
              />

              {errors.selling_price && (
                <Text style={globalStyles.errorMessage}>
                  Selling price is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Button loading={productLoading} onPress={handleSubmit(onSubmit)}>
                <ButtonText>Add Product</ButtonText>
              </Button>
            </BasicView>
          </View>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  dropdownWrapper: {
    marginVertical: 20,
  },
});

export default AddProduct;