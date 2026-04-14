import React, {useEffect, useRef, useState, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {useForm, Controller} from 'react-hook-form';
import {BottomSheetModal, BottomSheetModalProvider} from '@gorhom/bottom-sheet';
import {TextInput} from 'react-native-gesture-handler';
import {SITE_URL} from '../../../utils/config';

type DataObject = {
  id: number;
  name: string;
};

type FormValues = {
  phone?: string;
  membership_no?: string;
  firstname?: string;
  middlename?: string;
  sirname?: string;
  address?: string;
  package?: string;
};

export default function Insurance() {
  const [_dataArray, setDataArray] = useState<DataObject[]>([]);
  const [sheetTitle, setSheetTitle] = useState('');
  const [dataValues, setDataValues] = useState<FormValues>({});
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = ['65%'];

  const {control, handleSubmit, reset} = useForm<FormValues>();

  const getPackages = useCallback(async () => {
    try {
      const response = await fetch(`${SITE_URL}/package-info`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const json = await response.json();
      const data = Array.isArray(json) ? json : [];
      setDataArray(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch packages.');
      setDataArray([]);
    }
  }, []);

  useEffect(() => {
    getPackages();
  }, [getPackages]);

  const handlePresentModalPress = useCallback((title: string) => {
    setSheetTitle(title);

    if (title === 'Verify') {
      setDataValues({
        phone: '',
        membership_no: '',
      });
    } else if (title === 'New Application') {
      setDataValues({
        phone: '',
        firstname: '',
        middlename: '',
        sirname: '',
        address: '',
        package: '',
      });
    }

    bottomSheetModalRef.current?.present();
  }, []);

  const onSubmit = (data: FormValues) => {
    console.log('Form submitted:', data);
    reset();
    bottomSheetModalRef.current?.dismiss();
  };

  const renderField = (name: keyof FormValues, placeholder: string) => (
    <Controller
      key={name}
      control={control}
      name={name}
      rules={{required: true}}
      render={({field: {onChange, onBlur, value}}) => (
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          onBlur={onBlur}
          onChangeText={onChange}
          value={value ?? ''}
        />
      )}
    />
  );

  return (
    <BottomSheetModalProvider>
      <View style={styles.container}>
        <Text style={styles.title}>Insurance Services</Text>

        <ScrollView contentContainerStyle={styles.buttonGroup}>
          {['Verify', 'New Application'].map((title, idx, arr) => (
            <TouchableOpacity
              key={title}
              style={[
                styles.button,
                idx !== arr.length - 1 ? styles.buttonSpacing : null,
              ]}
              onPress={() => handlePresentModalPress(title)}>
              <Text style={styles.buttonText}>{title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <BottomSheetModal
          ref={bottomSheetModalRef}
          index={0}
          snapPoints={snapPoints}
          backgroundStyle={styles.sheetBackground}>
          <View style={styles.sheetContent}>
            <Text style={styles.sheetTitle}>{sheetTitle}</Text>

            {Object.keys(dataValues).map(key =>
              renderField(key as keyof FormValues, key.replace('_', ' ')),
            )}

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit(onSubmit)}>
              <Text style={styles.submitText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </BottomSheetModal>
      </View>
    </BottomSheetModalProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
  },
  buttonGroup: {},
  button: {
    backgroundColor: '#0066cc',
    padding: 14,
    borderRadius: 10,
  },
  buttonSpacing: {
    marginBottom: 16,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
  },
  sheetBackground: {
    backgroundColor: '#f4f4f4',
  },
  sheetContent: {
    padding: 20,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  submitButton: {
    backgroundColor: '#00cc66',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  submitText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});