import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  SafeAreaView,
  StyleSheet,
} from 'react-native';
import {useSelector} from 'react-redux';
import {Controller, useForm} from 'react-hook-form';
import DropDownPicker from 'react-native-dropdown-picker';

import {RootState} from '../../../app/store';
import {globalStyles} from '../../../style/global';
import {Container} from '../../../components/Container';
import {BasicView} from '../../../components/BasicView';
import {TextInputField} from '../../../components/TextInputField';
import Button from '../../../components/Button';
import {ButtonText} from '../../../components/ButtonText';
import {createApplication} from '../InsuranceSlice';

type BenefitOption = {
  label: string;
  value: string;
};

type FormValues = {
  name: string;
  others: string;
  price: string;
  benefits: string | null;
};

type CreateApplicationPayload = Parameters<typeof createApplication>[0];

const availableBenefits: BenefitOption[] = [
  {label: 'Doctor at home', value: 'Doctor at home'},
  {label: 'visit to any hospita', value: 'visit to any hospita'},
  {label: 'Appointment ', value: 'Appointment '},
];

const renderSelectedBenefits = (selectedBenefitsList: string[]) => {
  return selectedBenefitsList.map((selectedBenefitItem, index) => (
    <Text key={index} style={styles.selectedBenefitText}>
      {selectedBenefitItem}
    </Text>
  ));
};

const NewApplication = () => {
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<BenefitOption[]>(availableBenefits);
  const [selectedBenefitValue, setSelectedBenefitValue] = useState<string | null>(
    null,
  );
  const [selectedBenefit, setSelectedBenefit] = useState<string>('');

  const {user} = useSelector((state: RootState) => state.user);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<FormValues>({
    defaultValues: {
      name: '',
      others: '',
      price: '',
      benefits: null,
    },
  });

  const onSubmit = async (formData: FormValues) => {
    if (!user?.business?.id) {
      Alert.alert('Business information not found.');
      return;
    }

    if (!selectedBenefit) {
      Alert.alert('Please select a benefit.');
      return;
    }

    const parsedPrice = Number(formData.price);

    if (Number.isNaN(parsedPrice)) {
      Alert.alert('Please enter a valid amount price.');
      return;
    }

    const applicationData: CreateApplicationPayload = {
      id: String(user.business.id),
      provider: user.business.id,
      name: formData.name,
      others: formData.others,
      price: parsedPrice,
      benefits: selectedBenefit,
      product_id: selectedBenefitValue,
    };

    try {
      const response = await createApplication(applicationData);
      console.log(response);

      if (response?.ok) {
        Alert.alert('Package saved successfully!');
      }

      return response;
    } catch (error: any) {
      console.log(error);
      Alert.alert(JSON.stringify(error));
    }
  };

  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <Container>
          <View style={globalStyles.centerView} />
          <View>
            <Text style={globalStyles.mediumHeading}>Add Package</Text>
          </View>

          <View>
            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Name of the package.
              </Text>

              <Controller
                control={control}
                name="name"
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter The name of the package"
                    keyboardType="default"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />

              {errors.name && (
                <Text style={globalStyles.errorMessage}>name is required</Text>
              )}
            </BasicView>

            <BasicView>
              <View style={styles.selectedBenefitsContainer}>
                <Text style={styles.selectedBenefitsTitle}>
                  Selected Benefits:
                </Text>
                {renderSelectedBenefits(selectedBenefits)}
              </View>

              <Controller
                control={control}
                name="benefits"
                rules={{
                  maxLength: 225,
                  required: true,
                }}
                render={({field: {onChange, value}}) => (
                  <DropDownPicker
                    open={open}
                    value={value}
                    items={items}
                    setOpen={setOpen}
                    setItems={setItems}
                    setValue={(callback: any) => {
                      const nextValue =
                        typeof callback === 'function' ? callback(value) : callback;

                      onChange(nextValue);
                      setSelectedBenefitValue(nextValue);
                      setSelectedBenefits(nextValue ? [nextValue] : []);
                      setSelectedBenefit(nextValue ?? '');
                    }}
                  />
                )}
              />

              {errors.benefits && (
                <Text style={globalStyles.errorMessage}>
                  benefit is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Other benefits.
              </Text>

              <Controller
                control={control}
                name="others"
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter other benefits"
                    keyboardType="default"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />

              {errors.others && (
                <Text style={globalStyles.errorMessage}>
                  other package name is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Text
                style={[
                  globalStyles.inputFieldTitle,
                  globalStyles.marginTop20,
                ]}>
                Amount price
              </Text>

              <Controller
                control={control}
                name="price"
                rules={{
                  maxLength: 12,
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TextInputField
                    placeholder="Enter amount price of the package"
                    keyboardType="numeric"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />

              {errors.price && (
                <Text style={globalStyles.errorMessage}>
                  Amount price is required
                </Text>
              )}
            </BasicView>

            <BasicView>
              <Button onPress={handleSubmit(onSubmit)}>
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
  selectedBenefitsContainer: {
    marginVertical: 20,
  },
  selectedBenefitsTitle: {
    marginTop: 20,
  },
  selectedBenefitText: {
    marginTop: 4,
  },
});

export default NewApplication;