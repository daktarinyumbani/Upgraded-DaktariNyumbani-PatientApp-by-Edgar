import {
  View,
  Text,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import React, {useState} from 'react';
import {ScrollView} from 'react-native-gesture-handler';
import {PageContainer} from '../../components/PageContainer';
import {globalStyles} from '../../style/global';
import {BasicView} from '../../components/BasicView';
import {Controller, useForm} from 'react-hook-form';
import {TextInputField} from '../../components/TextInputField';
import OrderSummary from '../../components/OrderSummary';
import {colors} from '../../utils/colors';
import DatePicker from 'react-native-date-picker';
import DropDownPicker from 'react-native-dropdown-picker';
import Button from '../../components/Button';
import {ButtonText} from '../../components/ButtonText';
import {useSelector} from 'react-redux';
import {RootState} from '../../app/store';

type FormValues = {
  delivery_instructions: string;
  address: string;
};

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

const DeliveryInfo = ({navigation}: any) => {
  const [date, setDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [openDropDown, setDropDown] = useState(false);
  const [value, setValue] = useState<string | null>(null);
  const [isPressedBtn, setIsPressedBtn] = useState(false);
  const [items, setItems] = useState([
    {label: 'Delivery', value: 'office'},
    {label: 'Pick up from seller', value: 'user'},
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
      delivery_instructions: '',
      address: '',
    },
  });

  const getDateValue = (selectedDate: Date) => {
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const year = selectedDate.getFullYear();

    return `${day}/${month}/${year}`;
  };

  const getTime = (selectedDate: Date) => {
    return selectedDate.toLocaleTimeString('en-US');
  };

  const goToPayment = (data: FormValues) => {
    setIsPressedBtn(true);

    if (!user || value == null || date == null) {
      return;
    }

    const newData = {
      userName: `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim(),
      phoneNumber: user.phone ?? '',
      deliveryAddress:
        value === 'office'
          ? data.address
          : user.delivery_address?.address ?? '',
      deliveryInstruction: data.delivery_instructions,
      deliveryMethod: value,
      day: date,
      user_id: user.id,
    };

    navigation.navigate('PaymentScreen', {
      data: newData,
    });
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <OrderSummary />
          </BasicView>

          <BasicView>
            <Text style={[globalStyles.mediumHeading, styles.headingText]}>
              Delivery informations
            </Text>
          </BasicView>

          <BasicView>
            <Text
              style={[
                globalStyles.inputFieldTitle,
                globalStyles.marginTop20,
              ]}>
              Name:
            </Text>
            <TextInput
              value={`${user?.first_name ?? ''} ${user?.last_name ?? ''}`.trim()}
              editable={false}
            />
          </BasicView>

          <BasicView>
            <Text
              style={[
                globalStyles.inputFieldTitle,
                globalStyles.marginTop20,
              ]}>
              Phone:
            </Text>
            <TextInput value={user?.phone ?? ''} editable={false} />
          </BasicView>

          <BasicView>
            <DropDownPicker
              placeholder="Choose delivery"
              open={openDropDown}
              value={value}
              items={items}
              setOpen={setDropDown}
              setValue={setValue}
              setItems={setItems}
              listMode="SCROLLVIEW"
            />

            {value == null && isPressedBtn ? (
              <Text style={styles.errorText}>
                Please, choose delivery location.
              </Text>
            ) : (
              <View />
            )}
          </BasicView>

          {value === 'office' ? (
            <Controller
              control={control}
              rules={{
                maxLength: 150,
                required: true,
              }}
              render={({field: {onChange, onBlur, value: fieldValue}}) => (
                <TextInputField
                  placeholder="Address"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={fieldValue}
                />
              )}
              name="address"
            />
          ) : (
            <View />
          )}

          <BasicView>
            <Text
              style={[
                globalStyles.inputFieldTitle,
                globalStyles.marginTop20,
              ]}>
              Delivery instructions.
            </Text>

            <Controller
              control={control}
              rules={{
                maxLength: 150,
                required: true,
              }}
              render={({field: {onChange, onBlur, value: fieldValue}}) => (
                <TextInputField
                  placeholder="Delivery instructions"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={fieldValue}
                />
              )}
              name="delivery_instructions"
            />

            {errors.delivery_instructions && (
              <Text style={globalStyles.errorMessage}>
                Delivery instructions is required
              </Text>
            )}
          </BasicView>

          <BasicView>
            <Text
              style={[
                globalStyles.inputFieldTitle,
                globalStyles.marginTop20,
              ]}>
              Choose delivery time
            </Text>

            <TouchableOpacity
              style={styles.btnChange}
              onPress={() => setOpen(true)}>
              <Text style={styles.textChange}>
                {date == null ? 'Choose' : 'Change'}
              </Text>
            </TouchableOpacity>

            <DatePicker
              minimumDate={new Date()}
              modal
              open={open}
              date={date}
              onConfirm={(selectedDate: Date) => {
                setOpen(false);
                setDate(selectedDate);
              }}
              onCancel={() => {
                setOpen(false);
              }}
            />
          </BasicView>

          {date !== null ? (
            <BasicView style={styles.dateRow}>
              <Text style={styles.dateText}>{getDateValue(date)}</Text>
              <Text>{getTime(date)}</Text>
            </BasicView>
          ) : (
            <View />
          )}

          <BasicView>
            <View style={styles.buttonWrap}>
              <Button onPress={handleSubmit(goToPayment)}>
                <ButtonText>Payment</ButtonText>
              </Button>
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headingText: {
    fontSize: 21,
  },
  errorText: {
    color: 'red',
  },
  btnChange: {
    backgroundColor: colors.primaryBlue,
    padding: 5,
    borderRadius: 20,
    marginTop: 15,
    width: '35%',
    alignItems: 'center',
  },
  textChange: {
    color: colors.white,
    fontSize: 14,
  },
  dateRow: {
    flexDirection: 'row',
    marginTop: 20,
    justifyContent: 'center',
  },
  dateText: {
    marginRight: 20,
  },
  buttonWrap: {
    marginVertical: '7%',
  },
});

export default DeliveryInfo;