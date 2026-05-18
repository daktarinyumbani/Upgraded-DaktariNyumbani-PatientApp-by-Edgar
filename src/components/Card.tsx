import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Text} from 'react-native';
import styled from 'styled-components/native';
import {colors} from '../utils/colors';

const CardView = styled.TouchableOpacity<{
  backgroundColor: string;
  cardWidth: number;
  cardHeight: number;
  borderRadius: number;
  elevationLevel: number;
  paddingVerticalSize: number;
  paddingHorizontalSize: number;
  marginHorizontalSize: number;
  marginVerticalSize: number;
  justifyContentValue: string;
  alignItemsValue: string;
}>`
  background-color: ${({backgroundColor}) => backgroundColor};
  width: ${({cardWidth}) => cardWidth}px;
  min-height: ${({cardHeight}) => cardHeight}px;
  align-items: ${({alignItemsValue}) => alignItemsValue};
  justify-content: ${({justifyContentValue}) => justifyContentValue};
  border-radius: ${({borderRadius}) => borderRadius}px;
  elevation: ${({elevationLevel}) => elevationLevel};
  padding-top: ${({paddingVerticalSize}) => paddingVerticalSize}px;
  padding-bottom: ${({paddingVerticalSize}) => paddingVerticalSize}px;
  padding-left: ${({paddingHorizontalSize}) => paddingHorizontalSize}px;
  padding-right: ${({paddingHorizontalSize}) => paddingHorizontalSize}px;
  margin-top: ${({marginVerticalSize}) => marginVerticalSize}px;
  margin-bottom: ${({marginVerticalSize}) => marginVerticalSize}px;
  margin-left: ${({marginHorizontalSize}) => marginHorizontalSize}px;
  margin-right: ${({marginHorizontalSize}) => marginHorizontalSize}px;
`;

type CardProps = {
  onPress?: () => void;
  backgroundColor?: string;
  width?: number;
  height?: number;
  borderRadius?: number;
  elevation?: number;
  paddingVertical?: number;
  paddingHorizontal?: number;
  marginHorizontal?: number;
  marginVertical?: number;
  justifyContent?: string;
  alignItems?: string;
  children?: React.ReactNode;
  animationDelay?: number;
};

const Card = ({
  onPress,
  backgroundColor = colors.white,
  width = 120,
  height = 100,
  borderRadius = 18,
  elevation = 6,
  paddingVertical = 8,
  paddingHorizontal = 5,
  marginHorizontal = 0,
  marginVertical = 15,
  justifyContent = 'center',
  alignItems = 'center',
  children,
  animationDelay = 0,
}: CardProps) => {
  const translateX = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: 0,
        duration: 500,
        delay: animationDelay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        delay: animationDelay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [animationDelay, opacity, translateX]);

  const renderChildren =
    typeof children === 'string' ? <Text>{children}</Text> : children;

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{translateX}],
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 6},
        shadowOpacity: 0.06,
        shadowRadius: 12,
      }}>
      <CardView
        onPress={onPress}
        activeOpacity={0.85}
        backgroundColor={backgroundColor}
        cardWidth={width}
        cardHeight={height}
        borderRadius={borderRadius}
        elevationLevel={elevation}
        paddingVerticalSize={paddingVertical}
        paddingHorizontalSize={paddingHorizontal}
        marginHorizontalSize={marginHorizontal}
        marginVerticalSize={marginVertical}
        justifyContentValue={justifyContent}
        alignItemsValue={alignItems}>
        {renderChildren}
      </CardView>
    </Animated.View>
  );
};

export default Card;