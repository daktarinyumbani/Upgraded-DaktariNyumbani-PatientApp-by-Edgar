import React, {useState} from 'react';
import {View, Dimensions, TouchableOpacity, StyleSheet} from 'react-native';
import styled from 'styled-components/native';
import Modal from 'react-native-modal';
import {Rating} from 'react-native-ratings';

import {colors} from '../../../utils/colors';
import {BasicView} from '../../../components/BasicView';
import {globalStyles} from '../../../style/global';
import TextView from '../../../components/TextView';
import {RowView} from '../../../components/Views';
import {TextAreaInputField} from '../../../components/TextAreaInputField';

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
  height: ${height * 0.45}px;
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

function RatingModal({visible, cancel, confirm}: any) {
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState();

  const ratingCompleted = (value: any) => {
    console.log(value);
    setRating(value);
  };

  return (
    <View style={styles.wrapper}>
      <Modal
        style={styles.modal}
        isVisible={visible}
        swipeDirection="up"
        useNativeDriver={true}
        onBackdropPress={() => {
          cancel();
        }}
        hideModalContentWhileAnimating={true}>
        <ModalView>
          <Container>
            <ModalHandle />
            <BasicView style={globalStyles.marginTop30}>
              <TextView fontSize={26} color={colors.darkGrey} type="tabHeading">
                Rate Service
              </TextView>
            </BasicView>

            <BasicView>
              <Rating
                showRating
                onFinishRating={ratingCompleted}
                style={styles.rating}
              />

              <View style={styles.commentContainer}>
                <TextAreaInputField
                  placeholder="Enter Comments here"
                  onChangeText={setComment}
                  value={comment}
                />
              </View>
            </BasicView>
          </Container>

          <ModalFooter>
            <BasicView>
              <RowView>
                <TouchableOpacity
                  onPress={() => cancel()}
                  style={globalStyles.smallTransparentButton}>
                  <TextView
                    type="semiBold"
                    fontSize={16}
                    color={colors.dangerRed}>
                    Cancel
                  </TextView>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => confirm({comment, rating})}
                  style={[
                    globalStyles.smallTransparentButton,
                    styles.submitButton,
                  ]}>
                  <TextView type="semiBold" fontSize={16} color={colors.white}>
                    Submit Rating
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
  wrapper: {
    flex: 1,
    borderWidth: 1,
  },
  modal: {
    margin: 0,
    padding: 0,
  },
  rating: {
    paddingVertical: 10,
  },
  commentContainer: {
    paddingTop: 15,
  },
  submitButton: {
    backgroundColor: colors.primaryBlue,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
});

export default RatingModal;