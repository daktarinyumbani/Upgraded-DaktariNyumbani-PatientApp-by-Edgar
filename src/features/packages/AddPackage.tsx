import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  ToastAndroid,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {globalStyles} from '../../style/global';
import {Container} from '../../components/Container';
import {BasicView} from '../../components/BasicView';
import DropDownPicker from 'react-native-dropdown-picker';
import {Controller, useForm} from 'react-hook-form';
import {TextInputField} from '../../components/TextInputField';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {useAppDispatch, RootState} from '../../app/store';
import {useSelector} from 'react-redux';
import {
  createProduct,
  getAllProducts,
  type CreateProductDTO,
} from './PackageSlice';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';

type ProductItem = {
  id: string | number;
  brand?: {
    name?: string;
  };
  generic?: {
    name?: string;
  };
};

type DropdownItem = {
  label: string;
  value: string | number;
};

type FormValues = {
  qty: string;
  buying_price: string;
  selling_price: string;
};

const AddProduct = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const {loading: productLoading, allProducts} = useSelector(
    (state: RootState) => state.products,
  );
  const user = useSelector((state: RootState) => state.user.user);

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string | number | null>(null);
  const [items, setItems] = useState<DropdownItem[]>([]);
  const [message, setMessage] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<FormValues>({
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
    if (allProducts?.length) {
      const newItems: DropdownItem[] = allProducts.map((product: ProductItem) => ({
        value: product.id,
        label: `${product?.brand?.name ?? ''} (${product?.generic?.name ?? ''})`,
      }));
      setItems(newItems);
    } else {
      setItems([]);
    }
  }, [allProducts]);

  const setDisappearMessage = (text: string) => {
    setMessage(text);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const addProduct = (data: CreateProductDTO) => {
    dispatch(createProduct(data))
      .unwrap()
      .then(result => {
        if (result.status) {
          ToastAndroid.show('Product created successfully!', ToastAndroid.SHORT);
          navigation.navigate('ProductsScreen', {
            screen: 'ProductsScreen',
          });
        } else {
          setDisappearMessage(
            result.message || 'Unable to process request. Please try again later.',
          );
        }
      })
      .catch(error => {
        console.log('error');
        console.log(error);
        setDisappearMessage('Unable to process request. Please try again later.');
      });
  };

  const onSubmit = (data: FormValues) => {
    if (!value) {
      setDisappearMessage('Please choose a product.');
      return;
    }

    if (!user?.business?.id) {
      setDisappearMessage('Business not found. Please try again later.');
      return;
    }

    const payload: CreateProductDTO = {
      qty: Number(data.qty),
      buying_price: Number(data.buying_price),
      selling_price: Number(data.selling_price),
      product_id: Number(value),
      business_id: Number(user.business.id),
    };

    if (
      Number.isNaN(payload.qty) ||
      Number.isNaN(payload.buying_price) ||
      Number.isNaN(payload.selling_price) ||
      Number.isNaN(payload.product_id) ||
      Number.isNaN(payload.business_id)
    ) {
      setDisappearMessage('Please enter valid numeric values.');
      return;
    }

    addProduct(payload);
  };

  const callGetProductsName = useCallback(() => {
    setRefreshing(true);

    dispatch(getAllProducts())
      .unwrap()
      .finally(() => {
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
              <View style={styles.dropdownWrap}>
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
                render={({field: {onChange, onBlur, value: fieldValue}}) => (
                  <TextInputField
                    placeholder="Enter Quantity"
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={fieldValue}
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
                render={({field: {onChange, onBlur, value: fieldValue}}) => (
                  <TextInputField
                    placeholder="Enter buying price"
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={fieldValue}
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
                render={({field: {onChange, onBlur, value: fieldValue}}) => (
                  <TextInputField
                    placeholder="Enter selling price"
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={fieldValue}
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
                <ButtonText>Add Package</ButtonText>
              </Button>
            </BasicView>
          </View>
        </Container>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  dropdownWrap: {
    marginVertical: 20,
  },
});

export default AddProduct;