import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Controller, useForm} from 'react-hook-form';
import {useSelector} from 'react-redux';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';
import DatePicker from 'react-native-date-picker';
import DropDownPicker from 'react-native-dropdown-picker';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import {TextInputField} from '../../components/TextInputField';
import OrderSummary from '../../components/OrderSummary';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {RootState} from '../../app/store';

type FormValues = {
  delivery_instruction: string;
  address: string;
};

type DeliveryMethod = 'office' | 'user';

type DeliveryUser = {
  id: string | number;
  first_name?: string;
  last_name?: string;
  phone?: string;
  delivery_address?: {
    address?: string;
  };
  [key: string]: any;
};

const palette = {
  background: '#F6FAFF',
  white: '#FFFFFF',
  primaryBlue: '#1D4ED8',
  lightBlue: '#EAF2FF',
  primaryOrange: '#F97316',
  softOrange: '#FFF4EC',
  textDark: '#102A43',
  textMuted: '#6B7A90',
  border: '#E6EDF7',
  successBg: '#ECFDF5',
  successText: '#10B981',
  error: '#DC2626',
};

const DeliveryInfo = ({navigation}: any) => {
  const [date, setDate] = useState(new Date());
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [openDropDown, setDropDown] = useState(false);
  const [value, setValue] = useState<DeliveryMethod | null>(null);
  const [isPressedBtn, setIsPressedBtn] = useState(false);
  const [items, setItems] = useState([
    {label: 'Delivery to my address', value: 'office' as DeliveryMethod},
    {label: 'Pick up from seller', value: 'user' as DeliveryMethod},
  ]);

  const user = useSelector(
    (state: RootState) => state.user.user as DeliveryUser | null,
  );

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<FormValues>({
    defaultValues: {
      delivery_instruction: '',
      address: user?.delivery_address?.address ?? '',
    },
  });

  const fullName = useMemo(() => {
    return `${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim();
  }, [user?.first_name, user?.last_name]);

  const formattedDate = (selectedDate: Date) => {
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const formattedTime = (selectedDate: Date) => {
    return selectedDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const goToPayment = (formData: FormValues) => {
    setIsPressedBtn(true);

    if (!user) {
      return;
    }

    if (value == null) {
      return;
    }

    const newData = {
      userName: fullName,
      phoneNumber: user.phone ?? '',

      deliveryAddress:
        value === 'office'
          ? formData.address
          : user.delivery_address?.address ?? '',

      /**
       * Correct key for PaymentScreen, OrdersSlice, Laravel, and database.
       */
      delivery_instruction: formData.delivery_instruction.trim(),

      deliveryMethod: value,

      /**
       * Important:
       * Send a serializable string, not a Date object.
       */
      day: date.toISOString(),

      user_id: user.id,
    };

    console.log(
      'DeliveryInfo navigation data =>',
      JSON.stringify(newData, null, 2),
    );

    navigation.navigate('PaymentScreen', {
      data: newData,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <PageContainer>
          <BasicView style={styles.topSpacing}>
            <View style={styles.heroCard}>
              <View style={styles.heroTopRow}>
                <View style={styles.heroIconCircle}>
                  <FontAwesome5
                    iconStyle="solid"
                    name="shipping-fast"
                    size={20}
                    color={palette.primaryOrange}
                  />
                </View>

                <View style={styles.heroTextWrap}>
                  <View style={styles.heroBadge}>
                    <View style={styles.heroBadgeDot} />
                    <Text style={styles.heroBadgeText}>Delivery Details</Text>
                  </View>

                  <Text style={styles.heroTitle}>Delivery Information</Text>
                  <Text style={styles.heroSubtitle}>
                    Confirm your contact details, choose your delivery method,
                    and schedule a convenient time.
                  </Text>
                </View>
              </View>
            </View>
          </BasicView>

          <BasicView style={styles.summaryCard}>
            <OrderSummary />
          </BasicView>

          <BasicView style={styles.infoCard}>
            <Text style={styles.cardTitle}>Patient Details</Text>

            <View style={styles.readonlyField}>
              <Text style={styles.readonlyLabel}>Full name</Text>
              <TextInput
                value={fullName}
                editable={false}
                style={styles.readonlyInput}
                placeholder="Full name"
                placeholderTextColor={palette.textMuted}
              />
            </View>

            <View style={styles.readonlyField}>
              <Text style={styles.readonlyLabel}>Phone number</Text>
              <TextInput
                value={user?.phone ?? ''}
                editable={false}
                style={styles.readonlyInput}
                placeholder="Phone number"
                placeholderTextColor={palette.textMuted}
              />
            </View>
          </BasicView>

          <BasicView style={[styles.infoCard, styles.dropdownCard]}>
            <Text style={styles.cardTitle}>Delivery Method</Text>

            <View style={styles.dropdownWrap}>
              <DropDownPicker
                placeholder="Choose delivery method"
                open={openDropDown}
                value={value}
                items={items}
                setOpen={setDropDown}
                setValue={setValue}
                setItems={setItems}
                listMode="SCROLLVIEW"
                style={styles.dropdown}
                dropDownContainerStyle={styles.dropdownContainer}
                textStyle={styles.dropdownText}
                placeholderStyle={styles.dropdownPlaceholder}
                zIndex={3000}
                zIndexInverse={1000}
              />
            </View>

            {value == null && isPressedBtn ? (
              <Text style={styles.errorText}>
                Please choose a delivery method.
              </Text>
            ) : null}
          </BasicView>

          {value === 'office' ? (
            <BasicView style={styles.infoCard}>
              <Text style={styles.cardTitle}>Delivery Address</Text>

              <Controller
                control={control}
                rules={{
                  maxLength: 150,
                  required: value === 'office',
                }}
                render={({field: {onChange, onBlur, value: fieldValue}}) => (
                  <TextInputField
                    placeholder="Enter delivery address"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={fieldValue}
                  />
                )}
                name="address"
              />

              {errors.address ? (
                <Text style={styles.errorText}>Address is required</Text>
              ) : null}
            </BasicView>
          ) : null}

          <BasicView style={styles.infoCard}>
            <Text style={styles.cardTitle}>Delivery Instructions</Text>

            <Controller
              control={control}
              rules={{
                maxLength: 150,
                required: true,
              }}
              render={({field: {onChange, onBlur, value: fieldValue}}) => (
                <TextInputField
                  placeholder="Add gate number, landmark, or special notes"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={fieldValue}
                />
              )}
              name="delivery_instruction"
            />

            {errors.delivery_instruction ? (
              <Text style={styles.errorText}>
                Delivery instructions are required
              </Text>
            ) : null}
          </BasicView>

          <BasicView style={styles.infoCard}>
            <Text style={styles.cardTitle}>Preferred Delivery Time</Text>

            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setOpenDatePicker(true)}>
              <FontAwesome5
                iconStyle="solid"
                name="calendar-alt"
                size={14}
                color={palette.white}
              />

              <Text style={styles.changeButtonText}>Choose Date & Time</Text>
            </TouchableOpacity>

            <DatePicker
              minimumDate={new Date()}
              modal
              open={openDatePicker}
              date={date}
              onConfirm={(selectedDate: Date) => {
                setOpenDatePicker(false);
                setDate(selectedDate);
              }}
              onCancel={() => {
                setOpenDatePicker(false);
              }}
            />

            <View style={styles.dateInfoRow}>
              <View style={styles.dateInfoChip}>
                <FontAwesome5
                  iconStyle="solid"
                  name="calendar-day"
                  size={12}
                  color={palette.primaryBlue}
                />
                <Text style={styles.dateInfoText}>{formattedDate(date)}</Text>
              </View>

              <View style={styles.dateInfoChip}>
                <FontAwesome5
                  iconStyle="solid"
                  name="clock"
                  size={12}
                  color={palette.primaryBlue}
                />
                <Text style={styles.dateInfoText}>{formattedTime(date)}</Text>
              </View>
            </View>
          </BasicView>

          <BasicView>
            <View style={styles.buttonWrap}>
              <Button onPress={handleSubmit(goToPayment)}>
                <ButtonText>Continue to Payment</ButtonText>
              </Button>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  topSpacing: {
    marginTop: 18,
  },
  heroCard: {
    backgroundColor: palette.primaryBlue,
    borderRadius: 24,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: palette.softOrange,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  heroTextWrap: {
    flex: 1,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4EC',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  heroBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: palette.primaryOrange,
    marginRight: 8,
  },
  heroBadgeText: {
    color: palette.primaryOrange,
    fontSize: 12,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: palette.white,
  },
  heroSubtitle: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
    color: '#DCE8FF',
  },
  summaryCard: {
    marginTop: 18,
  },
  infoCard: {
    marginTop: 18,
    backgroundColor: palette.white,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    padding: 14,
  },
  dropdownCard: {
    zIndex: 3000,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: palette.textDark,
    marginBottom: 12,
  },
  readonlyField: {
    marginBottom: 14,
  },
  readonlyLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: palette.textMuted,
    marginBottom: 6,
  },
  readonlyInput: {
    height: 48,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 14,
    backgroundColor: '#F9FBFF',
    paddingHorizontal: 14,
    color: palette.textDark,
    fontSize: 14,
  },
  dropdownWrap: {
    zIndex: 3000,
  },
  dropdown: {
    borderColor: palette.border,
    borderRadius: 14,
    minHeight: 50,
  },
  dropdownContainer: {
    borderColor: palette.border,
    borderRadius: 14,
  },
  dropdownText: {
    color: palette.textDark,
    fontSize: 14,
  },
  dropdownPlaceholder: {
    color: palette.textMuted,
  },
  errorText: {
    color: palette.error,
    marginTop: 8,
    fontSize: 12,
  },
  changeButton: {
    height: 46,
    borderRadius: 14,
    backgroundColor: palette.primaryOrange,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  changeButtonText: {
    color: palette.white,
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  dateInfoRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dateInfoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.lightBlue,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginRight: 10,
    marginTop: 8,
  },
  dateInfoText: {
    marginLeft: 6,
    color: palette.primaryBlue,
    fontSize: 12,
    fontWeight: '700',
  },
  buttonWrap: {
    marginVertical: 24,
  },
});

export default DeliveryInfo;