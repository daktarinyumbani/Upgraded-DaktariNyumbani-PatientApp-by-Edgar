import React from 'react';
import styled from 'styled-components/native';
import {colors} from '../utils/colors';
import {ActivityIndicator, Dimensions, Text} from 'react-native';

const width = Dimensions.get('window').width;

interface ButtonProps {
  loading?: boolean;
  onPress?: () => void;
  children?: React.ReactNode;
  height?: number;
  backgroundColor?: string;
  elevation?: number;
}

const Button: React.FC<ButtonProps> = ({
  loading,
  onPress,
  children,
  height = 60,
  backgroundColor = colors.primaryBlue,
  elevation = 0,
}) => {
  const Touchable = styled.TouchableOpacity`
    background-color: ${backgroundColor};
    align-items: center;
    height: ${height}px;
    width: ${width - 32}px;
    border-radius: 6px;
    justify-content: center;
    margin-vertical: 15px;
    elevation: ${elevation};
  `;

  const renderChildren =
    typeof children === 'string' ? (
      <Text style={{color: colors.white}}>{children}</Text>
    ) : (
      children
    );

  return (
    <Touchable disabled={loading} onPress={onPress}>
      {loading ? (
        <ActivityIndicator size={20} color={colors.white} />
      ) : (
        renderChildren
      )}
    </Touchable>
  );
};

export default Button;
