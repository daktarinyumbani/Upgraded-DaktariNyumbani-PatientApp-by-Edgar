import styled from 'styled-components/native';
import {colors} from '../utils/colors';
import {Dimensions} from 'react-native';

const width = Dimensions.get('window').width;

export const Container = styled.View`
  flex: 1;
  background-color: ${colors.lightGrey};
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
  width: ${width}px;
`;
