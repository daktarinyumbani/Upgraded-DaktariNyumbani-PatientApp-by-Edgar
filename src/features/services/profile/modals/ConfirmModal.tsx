import React, {useState} from 'react';
import {
  View,
  Dimensions,
  TouchableOpacity,
  Platform,
  StyleSheet,
} from 'react-native';
import styled from 'styled-components/native';
import Modal from 'react-native-modal';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import FontAwesome5 from '@react-native-vector-icons/fontawesome5';

import {colors} from '../../../../utils/colors';
import {BasicView} from '../../../../components/BasicView';
import {globalStyles} from '../../../../style/global';
import TextView from '../../../../components/TextView';
import {RowView} from '../../../../components/Views';
import {TouchableInfo} from '../../../../components/list/TouchableInfo';

const width = Dimensions.get('window').width;
const height = Dimensions.get('window').height;

export const ModalView = styled.View`
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
`;

export const Container = styled.View`
  width: ${width}px;
  height: ${height * 0.35}px;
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

function ConfirmModal({visible, cancel, confirm}: any) {
  const [date, setDate] = useState(new Date());
  const [mode, setMode] = useState('date');
  const [show, setShow] = useState(false);

  const confirmDateTime = () => {
    confirm(date);
  };

  const onChange = (_event: any, selectedDate: any) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === 'ios');
    setDate(currentDate);
  };

  const showMode = (currentMode: any) => {
    setShow(true);
    setMode(currentMode);
  };

  const showDatepicker = () => {
    showMode('date');
  };

  const showTimepicker = () => {
    showMode('time');
  };

  return (
    <View style={styles.root}>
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

            <BasicView style={globalStyles.marginTop30}>
              <TextView fontSize={26} color={colors.darkGrey} type="tabHeading">
                Confirm Request
              </TextView>
            </BasicView>

            <BasicView>
              <View>
                <TextView
                  fontSize={18}
                  color={colors.secondaryOrange}
                  type="semiBold">
                  Appointment Date
                </TextView>

                <TouchableInfo onPress={showDatepicker}>
                  <TextView
                    fontSize={14}
                    color={colors.darkGrey}
                    type="regular">
                    <FontAwesome5
                      name="calendar"
                      color={colors.alsoGrey}
                      size={16}
                    />
                    {'  '}
                    {dayjs(date).format('MMMM D, YYYY')}
                    <TextView type="semiBold" fontSize={12}>
                      {'  '}(Tap to change)
                    </TextView>
                  </TextView>
                </TouchableInfo>
              </View>

              <View style={globalStyles.marginTop20}>
                <TextView
                  fontSize={18}
                  color={colors.secondaryOrange}
                  type="semiBold">
                  Appointment Time
                </TextView>

                <TouchableInfo onPress={showTimepicker}>
                  <TextView
                    fontSize={14}
                    color={colors.darkGrey}
                    type="regular">
                    <FontAwesome5
                      name="clock"
                      color={colors.alsoGrey}
                      size={16}
                    />
                    {'  '}
                    {dayjs(date).format('h:mm A')}
                    <TextView type="semiBold" fontSize={12}>
                      {'  '}(Tap to change)
                    </TextView>
                  </TextView>
                </TouchableInfo>
              </View>

              {show && (
                <DateTimePicker
                  testID="dateTimePicker"
                  value={date}
                  mode={mode as any}
                  is24Hour={true}
                  display="default"
                  onChange={onChange}
                />
              )}
            </BasicView>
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
                  onPress={confirmDateTime}
                  style={[
                    globalStyles.smallTransparentButton,
                    styles.confirmButton,
                  ]}>
                  <TextView type="semiBold" fontSize={16} color={colors.white}>
                    Confirm
                  </TextView>
                </TouchableOpacity>
              </RowView>
            </BasicView>
          </ModalFooter>
        </ModalView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    borderWidth: 1,
  },
  modal: {
    margin: 0,
    padding: 0,
  },
  confirmButton: {
    backgroundColor: colors.primaryBlue,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
});

export default ConfirmModal;