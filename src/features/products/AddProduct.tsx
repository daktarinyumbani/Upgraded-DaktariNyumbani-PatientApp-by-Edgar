import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  ToastAndroid,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import DropDownPicker from 'react-native-dropdown-picker';
import {Controller, useForm} from 'react-hook-form';
import {useSelector} from 'react-redux';
import {Feather as Icon} from '@react-native-vector-icons/feather';

import {RootState, useAppDispatch} from '../../app/store';
import {createProduct, getAllProducts} from './ProductSlice';

type ProductOption = {
  value: number;
  label: string;
};

type CatalogProduct = {
  id: number;
  name?: string;
  product?: string;
  brand?: {
    name?: string;
  } | null;
  generic?: {
    name?: string;
  } | null;
  [key: string]: any;
};

type AddProductFormValues = {
  qty: string;
  buying_price: string;
  selling_price: string;
};

const palette = {
  primary: '#1D4ED8',
  primarySoft: '#EAF2FF',
  orange: '#F97316',
  orangeSoft: '#FFF1E8',
  green: '#16A34A',
  greenSoft: '#EAFBF1',
  red: '#DC2626',
  redSoft: '#FFF1F2',
  background: '#F7FAFF',
  card: '#FFFFFF',
  text: '#102A43',
  muted: '#6B7A90',
  border: '#E6EDF7',
  softBorder: '#EEF4FC',
  white: '#FFFFFF',
  overlay: 'rgba(15, 23, 42, 0.28)',
};

const ArrowDownIcon = () => (
  <Icon name="chevron-down" size={18} color={palette.muted} />
);

const ArrowUpIcon = () => (
  <Icon name="chevron-up" size={18} color={palette.muted} />
);

const TickIcon = () => <Icon name="check" size={16} color={palette.primary} />;

const AddProduct = ({navigation}: any) => {
  const dispatch = useAppDispatch();

  const {loading: productLoading, allProducts} = useSelector(
    (state: RootState) => state.products,
  );

  const {user} = useSelector((state: RootState) => state.user);

  const businessId = user?.business?.id;
  const businessName = user?.business?.name || 'Health Inventory';

  const [open, setOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null,
  );
  const [items, setItems] = useState<ProductOption[]>([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');
  const [refreshing, setRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
  } = useForm<AddProductFormValues>({
    defaultValues: {
      qty: '',
      buying_price: '',
      selling_price: '',
    },
  });

  const productCatalog = useMemo<CatalogProduct[]>(() => {
    return Array.isArray(allProducts) ? (allProducts as CatalogProduct[]) : [];
  }, [allProducts]);

  const selectedProduct = useMemo<CatalogProduct | undefined>(() => {
    if (!selectedProductId) {
      return undefined;
    }

    return productCatalog.find(
      product => Number(product.id) === Number(selectedProductId),
    );
  }, [productCatalog, selectedProductId]);

  useEffect(() => {
    dispatch(getAllProducts());
  }, [dispatch]);

  useEffect(() => {
    const productItems: ProductOption[] = productCatalog.map(product => {
      const brandName =
        product.brand?.name || product.name || product.product || 'Product';

      const genericName = product.generic?.name || 'Generic';

      return {
        value: Number(product.id),
        label: `${brandName} (${genericName})`,
      };
    });

    setItems(productItems);
  }, [productCatalog]);

  const showTempMessage = (
    text: string,
    type: 'error' | 'success' = 'error',
  ) => {
    setMessageType(type);
    setMessage(text);

    setTimeout(() => {
      setMessage('');
    }, 5000);
  };

  const loadProductNames = useCallback(async () => {
    try {
      setRefreshing(true);
      await dispatch(getAllProducts()).unwrap();
    } catch (error) {
      showTempMessage('Unable to refresh products. Please try again.');
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  const validatePositiveNumber = (value: string) => {
    const amount = Number(value);

    if (!value?.trim()) {
      return 'This field is required.';
    }

    if (Number.isNaN(amount) || amount <= 0) {
      return 'Enter a valid positive number.';
    }

    return true;
  };

  const onSubmit = async (data: AddProductFormValues) => {
    if (isSaving || productLoading) {
      return;
    }

    if (!businessId) {
      showTempMessage('Business information is missing.');
      return;
    }

    if (!selectedProductId) {
      showTempMessage('Please choose a product.');
      return;
    }

    const payload = {
      product_id: Number(selectedProductId),
      business_id: Number(businessId),
      qty: Number(data.qty),
      buying_price: Number(data.buying_price),
      selling_price: Number(data.selling_price),
    };

    try {
      setIsSaving(true);

      await dispatch(createProduct(payload)).unwrap();

      ToastAndroid.show('Product created successfully!', ToastAndroid.SHORT);
      showTempMessage('Product created successfully.', 'success');

      reset({
        qty: '',
        buying_price: '',
        selling_price: '',
      });

      setSelectedProductId(null);
      setOpen(false);

      navigation.navigate('ProductsScreen', {
        screen: 'ProductsScreen',
      });
    } catch (error: any) {
      const errorMessage =
        typeof error === 'string'
          ? error
          : error?.message || 'Unable to process request. Please try again.';

      showTempMessage(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const renderInput = ({
    title,
    helper,
    name,
    placeholder,
    icon,
  }: {
    title: string;
    helper: string;
    name: keyof AddProductFormValues;
    placeholder: string;
    icon: string;
  }) => (
    <View style={styles.fieldBlock}>
      <View style={styles.labelRow}>
        <View style={styles.labelIcon}>
          <Icon name={icon as any} size={16} color={palette.primary} />
        </View>

        <View style={styles.labelInfo}>
          <Text style={styles.label}>{title}</Text>
          <Text style={styles.helperText}>{helper}</Text>
        </View>
      </View>

      <Controller
        control={control}
        name={name}
        rules={{
          validate: validatePositiveNumber,
          maxLength: {
            value: 12,
            message: 'Maximum length is 12 characters.',
          },
        }}
        render={({field: {onChange, onBlur, value}}) => (
          <TextInput
            style={[
              styles.textInput,
              errors[name] ? styles.textInputError : null,
            ]}
            placeholder={placeholder}
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            editable={!isSaving && !productLoading}
          />
        )}
      />

      {errors[name] ? (
        <Text style={styles.errorText}>
          {String(errors[name]?.message || `${title} is required.`)}
        </Text>
      ) : null}
    </View>
  );

  const isBusy = isSaving || productLoading;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={loadProductNames}
            />
          }>
          <View style={styles.headerCard}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerEyebrow}>Inventory Setup</Text>
                <Text style={styles.headerTitle}>Add Product Stock</Text>
              </View>

              <View style={styles.headerIcon}>
                <Icon name="plus-circle" size={25} color={palette.white} />
              </View>
            </View>

            <Text style={styles.headerSubtitle}>
              Add stock, buying price, and selling price for products available
              in your health business inventory.
            </Text>

            <View style={styles.headerStatusRow}>
              <View style={styles.liveDot} />
              <Text style={styles.headerStatusText}>{businessName}</Text>
            </View>
          </View>

          {!businessId ? (
            <View style={styles.warningCard}>
              <View style={styles.warningIcon}>
                <Icon name="alert-triangle" size={20} color={palette.orange} />
              </View>

              <View style={styles.warningInfo}>
                <Text style={styles.warningTitle}>Business profile missing</Text>
                <Text style={styles.warningText}>
                  We could not find your business profile. Please complete
                  business setup before adding products.
                </Text>
              </View>
            </View>
          ) : null}

          {!!message ? (
            <View
              style={[
                styles.statusCard,
                messageType === 'success'
                  ? styles.successStatusCard
                  : styles.errorStatusCard,
              ]}>
              <View
                style={[
                  styles.statusIcon,
                  messageType === 'success'
                    ? styles.successStatusIcon
                    : styles.errorStatusIcon,
                ]}>
                <Icon
                  name={messageType === 'success' ? 'check-circle' : 'info'}
                  size={18}
                  color={messageType === 'success' ? palette.green : palette.red}
                />
              </View>

              <Text
                style={[
                  styles.statusText,
                  messageType === 'success'
                    ? styles.successStatusText
                    : styles.errorStatusText,
                ]}>
                {message}
              </Text>
            </View>
          ) : null}

          <View style={[styles.formCard, open && styles.formCardOpen]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Product Details</Text>
              <Text style={styles.sectionSubtitle}>
                Select a product and enter stock pricing information
              </Text>
            </View>

            <View style={[styles.fieldBlock, styles.dropdownFieldBlock]}>
              <View style={styles.labelRow}>
                <View style={styles.labelIcon}>
                  <Icon name="package" size={16} color={palette.primary} />
                </View>

                <View style={styles.labelInfo}>
                  <Text style={styles.label}>Choose Product</Text>
                  <Text style={styles.helperText}>
                    Select from approved product catalogue
                  </Text>
                </View>
              </View>

              <DropDownPicker
                open={open}
                value={selectedProductId}
                items={items}
                setOpen={setOpen}
                setValue={setSelectedProductId}
                setItems={setItems}
                disabled={isBusy}
                placeholder="Select product"
                placeholderStyle={styles.dropdownPlaceholder}
                textStyle={styles.dropdownText}
                labelStyle={styles.dropdownText}
                style={[
                  styles.dropdown,
                  !selectedProductId && message ? styles.dropdownError : null,
                ]}
                dropDownContainerStyle={styles.dropdownContainer}
                listItemLabelStyle={styles.dropdownItemLabel}
                selectedItemLabelStyle={styles.dropdownSelectedLabel}
                listMode="SCROLLVIEW"
                searchable
                searchPlaceholder="Search product..."
                searchTextInputStyle={styles.searchInput}
                ArrowDownIconComponent={ArrowDownIcon}
                ArrowUpIconComponent={ArrowUpIcon}
                TickIconComponent={TickIcon}
                zIndex={5000}
                zIndexInverse={1000}
              />

              {selectedProduct ? (
                <View style={styles.selectedProductCard}>
                  <View style={styles.selectedProductIcon}>
                    <Icon name="check" size={17} color={palette.green} />
                  </View>

                  <View style={styles.selectedProductInfo}>
                    <Text style={styles.selectedProductTitle}>
                      Selected product
                    </Text>

                    <Text style={styles.selectedProductText}>
                      {selectedProduct.brand?.name ||
                        selectedProduct.product ||
                        selectedProduct.name ||
                        'Product'}{' '}
                      {selectedProduct.generic?.name
                        ? `(${selectedProduct.generic.name})`
                        : ''}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>

            {renderInput({
              title: 'Quantity',
              helper: 'Enter available stock quantity',
              name: 'qty',
              placeholder: 'Enter quantity',
              icon: 'layers',
            })}

            {renderInput({
              title: 'Buying Price',
              helper: 'Enter unit purchase price',
              name: 'buying_price',
              placeholder: 'Enter buying price',
              icon: 'download',
            })}

            {renderInput({
              title: 'Selling Price',
              helper: 'Enter unit selling price',
              name: 'selling_price',
              placeholder: 'Enter selling price',
              icon: 'upload',
            })}

            <TouchableOpacity
              activeOpacity={0.9}
              disabled={isBusy}
              style={[styles.submitButton, isBusy && styles.submitButtonBusy]}
              onPress={handleSubmit(onSubmit)}>
              {isBusy ? (
                <>
                  <ActivityIndicator color={palette.white} />
                  <Text style={styles.submitButtonText}>Saving product...</Text>
                </>
              ) : (
                <>
                  <Text style={styles.submitButtonText}>Add Product</Text>
                  <Icon
                    name="arrow-right"
                    size={18}
                    color={palette.white}
                    style={styles.submitButtonIcon}
                  />
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>

        {isBusy ? (
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingCard}>
              <View style={styles.loadingIconWrap}>
                <ActivityIndicator color={palette.primary} />
              </View>

              <Text style={styles.loadingTitle}>Saving Product</Text>
              <Text style={styles.loadingSubtitle}>
                Please wait while we update your inventory.
              </Text>
            </View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 36,
  },
  headerCard: {
    backgroundColor: palette.primary,
    borderRadius: 28,
    padding: 22,
    shadowColor: '#0F172A',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: {width: 0, height: 8},
    elevation: 6,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerEyebrow: {
    color: '#BFDBFE',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  headerTitle: {
    color: palette.white,
    fontSize: 24,
    fontWeight: '900',
    maxWidth: 230,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSubtitle: {
    marginTop: 14,
    color: '#E0ECFF',
    fontSize: 13,
    lineHeight: 20,
  },
  headerStatusRow: {
    marginTop: 18,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 8,
  },
  headerStatusText: {
    color: palette.white,
    fontSize: 12,
    fontWeight: '800',
  },
  warningCard: {
    marginTop: 16,
    backgroundColor: palette.orangeSoft,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FED7AA',
    flexDirection: 'row',
  },
  warningIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  warningInfo: {
    flex: 1,
  },
  warningTitle: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  warningText: {
    marginTop: 5,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  statusCard: {
    marginTop: 16,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  errorStatusCard: {
    backgroundColor: palette.redSoft,
    borderColor: '#FECDD3',
  },
  successStatusCard: {
    backgroundColor: palette.greenSoft,
    borderColor: '#BBF7D0',
  },
  statusIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  errorStatusIcon: {
    backgroundColor: palette.white,
  },
  successStatusIcon: {
    backgroundColor: palette.white,
  },
  statusText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  errorStatusText: {
    color: palette.red,
  },
  successStatusText: {
    color: palette.green,
  },
  formCard: {
    marginTop: 18,
    backgroundColor: palette.card,
    borderRadius: 26,
    padding: 18,
    borderWidth: 1,
    borderColor: palette.softBorder,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 5},
    elevation: 2,
    overflow: 'visible',
    zIndex: 1,
  },
  formCardOpen: {
    zIndex: 5000,
    elevation: 5000,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '900',
  },
  sectionSubtitle: {
    marginTop: 4,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  fieldBlock: {
    marginBottom: 16,
  },
  dropdownFieldBlock: {
    zIndex: 5000,
    elevation: 5000,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  labelIcon: {
    width: 34,
    height: 34,
    borderRadius: 14,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  labelInfo: {
    flex: 1,
  },
  label: {
    color: palette.text,
    fontSize: 14,
    fontWeight: '900',
  },
  helperText: {
    marginTop: 3,
    color: palette.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  dropdown: {
    minHeight: 58,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    backgroundColor: palette.white,
    paddingHorizontal: 8,
  },
  dropdownError: {
    borderColor: palette.red,
  },
  dropdownContainer: {
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    borderRadius: 16,
    backgroundColor: palette.white,
    overflow: 'hidden',
  },
  dropdownPlaceholder: {
    color: '#94A3B8',
    fontSize: 14,
  },
  dropdownText: {
    fontSize: 14,
    color: palette.text,
  },
  dropdownItemLabel: {
    color: palette.text,
  },
  dropdownSelectedLabel: {
    color: palette.primary,
    fontWeight: '800',
  },
  searchInput: {
    borderColor: palette.border,
    borderRadius: 12,
    color: palette.text,
  },
  selectedProductCard: {
    marginTop: 12,
    backgroundColor: palette.greenSoft,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedProductIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  selectedProductInfo: {
    flex: 1,
  },
  selectedProductTitle: {
    color: palette.green,
    fontSize: 12,
    fontWeight: '900',
  },
  selectedProductText: {
    marginTop: 3,
    color: palette.text,
    fontSize: 12,
    fontWeight: '700',
  },
  textInput: {
    minHeight: 58,
    borderRadius: 16,
    backgroundColor: palette.white,
    borderWidth: 1.5,
    borderColor: '#D9E5F4',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: palette.text,
  },
  textInputError: {
    borderColor: palette.red,
    backgroundColor: '#FFFBFB',
  },
  errorText: {
    marginTop: 8,
    color: palette.red,
    fontSize: 12,
    fontWeight: '700',
  },
  submitButton: {
    marginTop: 4,
    height: 58,
    borderRadius: 18,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: palette.primary,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 4,
  },
  submitButtonBusy: {
    opacity: 0.88,
  },
  submitButtonText: {
    color: palette.white,
    fontSize: 16,
    fontWeight: '900',
    marginLeft: 8,
  },
  submitButtonIcon: {
    marginLeft: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: palette.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingCard: {
    width: '100%',
    maxWidth: 330,
    backgroundColor: palette.white,
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  loadingIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  loadingTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: palette.text,
  },
  loadingSubtitle: {
    marginTop: 6,
    fontSize: 12,
    color: palette.muted,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default AddProduct;