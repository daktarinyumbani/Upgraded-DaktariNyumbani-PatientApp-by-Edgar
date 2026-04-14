import React, {useState} from 'react';
import {
  Dimensions,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import styled from 'styled-components/native';
import Modal from 'react-native-modal';

import {colors} from '../../../utils/colors';
import {BasicView} from '../../../components/BasicView';
import {globalStyles} from '../../../style/global';
import TextView from '../../../components/TextView';
import {RowView} from '../../../components/Views';
import RadioButton from '../../../components/RadioButton';
import Button from '../../../components/Button';
import {ButtonText} from '../../../components/ButtonText';

const width = Dimensions.get('window').width;
const height = Dimensions.get('window').height;

type Props = {
  visible: boolean;
  cancel: () => void;
};

type PaymentMethod = {
  id: string;
  name: string;
  img_url: string;
};

export const ModalView = styled.View`
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
`;

export const Container = styled.View`
  width: ${width}px;
  height: ${height * 0.65}px;
  background-color: ${colors.white};
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  padding-top: 10px;
`;

export const ModalHandle = styled.View`
  width: 100px;
  height: 7px;
  background-color: ${colors.primaryBlue};
  border-radius: 10px;
  align-self: center;
`;

export const ModalFooter = styled.View`
  width: ${width}px;
  height: 80px;
  background-color: ${colors.white};
  padding-vertical: 10px;
  justify-self: flex-end;
`;

function PaymentInstructionsModal({visible, cancel}: Props) {
  const [radioValue, setRadioValue] = useState<string | number>('');
  const [paymentNumber, setPaymentNumber] = useState('');

  const methods: PaymentMethod[] = [
    {
      id: '1',
      name: 'M-pesa',
      img_url:
        'https://firebasestorage.googleapis.com/v0/b/daktari-nyumbani.appspot.com/o/payments%2Flogos%2Fmpesa.jpg?alt=media&token=726464af-36a9-4651-b124-f28fd5ef0d5c',
    },
    {
      id: '2',
      name: 'Tigo-pesa',
      img_url:
        'https://firebasestorage.googleapis.com/v0/b/daktari-nyumbani.appspot.com/o/payments%2Flogos%2Ftigo-pesa.png?alt=media&token=08b36ca4-4ca8-49d6-8918-49c4374c95ad',
    },
    {
      id: '3',
      name: 'Airtel Money',
      img_url:
        'https://firebasestorage.googleapis.com/v0/b/daktari-nyumbani.appspot.com/o/payments%2Flogos%2Fairtel.jpeg?alt=media&token=a5f87b5a-1bf4-4a79-b93d-e46689a26473',
    },
    {
      id: '4',
      name: 'Visa',
      img_url:
        'https://firebasestorage.googleapis.com/v0/b/daktari-nyumbani.appspot.com/o/payments%2Flogos%2Fvisa.png?alt=media&token=42ee6e21-9f7b-4243-811a-3c70ca169ad8',
    },
    {
      id: '5',
      name: 'Master card',
      img_url:
        'https://firebasestorage.googleapis.com/v0/b/daktari-nyumbani.appspot.com/o/payments%2Flogos%2Fmastercard.png?alt=media&token=1dfb8825-75fe-4cb6-ba17-086d232f3ee0',
    },
  ];

  const handleSetRadioValue = (value: string | number) => {
    setRadioValue(value);
  };

  const handlePayment = () => {
    console.log('Payment number:', paymentNumber);
    cancel();
  };

  return (
    <ScrollView>
      <Modal
        style={styles.modal}
        isVisible={visible}
        swipeDirection="up"
        useNativeDriver={true}
        onBackdropPress={cancel}
        hideModalContentWhileAnimating={true}>
        <ModalView>
          <Container>
            <ModalHandle />

            <BasicView style={globalStyles.marginTop10}>
              <RadioButton
                radioArray={methods}
                image
                showInput
                title="Choose payment method"
                setRadioValue={handleSetRadioValue}
                radioValue={radioValue}
                paymentNumber={paymentNumber}
                setPaymentNumber={setPaymentNumber}
              />

              <Button
                onPress={handlePayment}
                backgroundColor={colors.darkGrey}
                height={55}
                elevation={4}>
                <ButtonText>Pay now</ButtonText>
              </Button>
            </BasicView>

            <BasicView style={globalStyles.marginTop20} />
          </Container>

          <ModalFooter>
            <BasicView>
              <RowView>
                <TouchableOpacity
                  onPress={cancel}
                  style={globalStyles.smallTransparentButton}>
                  <TextView
                    type="semiBold"
                    fontSize={16}
                    color={colors.dangerRed}>
                    Cancel
                  </TextView>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={cancel}
                  style={[
                    globalStyles.smallTransparentButton,
                    styles.okButton,
                  ]}>
                  <TextView type="semiBold" fontSize={16} color={colors.white}>
                    Ok
                  </TextView>
                </TouchableOpacity>
              </RowView>
            </BasicView>
          </ModalFooter>
        </ModalView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    padding: 0,
  },
  okButton: {
    backgroundColor: colors.primaryBlue,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
});

export default PaymentInstructionsModal;