import React, {ReactNode, useMemo} from 'react';
import {Text, TextStyle} from 'react-native';
import {colors} from '../utils/colors';

type TextType =
  | 'tabHeading'
  | 'cardTitle'
  | 'pageSubHeading'
  | 'cardSubHeading'
  | 'semiBold'
  | 'regular'
  | 'light';

interface Props {
  children: ReactNode;
  color?: string;
  type?: TextType;
  align?: 'left' | 'center' | 'right';
  fontSize?: number;
  fontFamily?: string;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  lineHeight?: number;
  style?: TextStyle;
  onPress?: () => void;
}

const TextView: React.FC<Props> = ({
  children,
  color = colors.darkGrey,
  type = 'regular',
  align = 'left',
  fontSize,
  fontFamily,
  textTransform = 'none',
  lineHeight,
  style,
  onPress,
}) => {
  const computedStyle = useMemo<TextStyle>(() => {
    let resolvedFontFamily = fontFamily ?? 'Prompt-Regular';
    let resolvedFontSize = fontSize ?? 14;
    let resolvedColor = color;

    switch (type) {
      case 'tabHeading':
        resolvedFontFamily = 'Prompt-Light';
        resolvedFontSize = fontSize ?? 30;
        break;

      case 'cardTitle':
        resolvedFontFamily = 'Prompt-Regular';
        resolvedFontSize = fontSize ?? 12;
        break;

      case 'pageSubHeading':
        resolvedFontFamily = 'Prompt-SemiBold';
        resolvedFontSize = 20;
        break;

      case 'cardSubHeading':
        resolvedFontFamily = 'Prompt-SemiBold';
        resolvedFontSize = fontSize ?? 16;
        resolvedColor = colors.secondaryOrange;
        break;

      case 'semiBold':
        resolvedFontFamily = 'Prompt-SemiBold';
        break;

      case 'light':
        resolvedFontFamily = 'Prompt-Light';
        break;

      case 'regular':
      default:
        resolvedFontFamily = 'Prompt-Regular';
        break;
    }

    return {
      color: resolvedColor,
      textAlign: align,
      fontFamily: resolvedFontFamily,
      fontSize: resolvedFontSize, // ✅ NUMBER ONLY
      textTransform,
      lineHeight,
      flexWrap: 'wrap',
    };
  }, [type, fontSize, fontFamily, color, align, textTransform, lineHeight]);

  return (
    <Text onPress={onPress} style={[computedStyle, style]}>
      {children}
    </Text>
  );
};

export default TextView;
