import {StyleSheet} from 'react-native';
import {colors} from '../utils/colors';

export const globalStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.lightGrey,
    marginHorizontal: 16,
  },
  verticalLogo: {
    width: 160,
    height: 200,
  },
  horizontalLogo: {
    width: 150,
    height: 50,
  },
  centerView: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  largeHeading: {
    fontFamily: 'Prompt-Black',
    textTransform: 'uppercase',
    fontSize: 60,
    textAlign: 'center',
    color: colors.primaryBlue,
  },
  mediumHeading: {
    fontFamily: 'Prompt-Bold',
    textTransform: 'capitalize',
    fontSize: 35,
    textAlign: 'left',
    justifyContent: 'flex-start',
    lineHeight: 40,
    color: colors.primaryBlue,
  },
  errorMessage: {
    color: colors.dangerRed,
    fontFamily: 'Prompt-Regular',
  },
  inputFieldTitle: {
    fontFamily: 'Prompt-Regular',
    color: colors.primaryBlue,
    fontSize: 16,
  },
  touchableOpacityPlain: {},
  touchablePlainTextSecondary: {
    fontFamily: 'Prompt-Regular',
    color: colors.secondaryOrange,
    fontSize: 16,
  },
  primaryButton: {
    backgroundColor: colors.primaryBlue,
    height: 70,
    borderRadius: 6,
    justifyContent: 'center',
  },
  smallTransparentButton: {
    borderRadius: 4,
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  primaryButtonText: {
    fontFamily: 'Prompt-Regular',
    color: colors.white,
    fontSize: 18,
    textAlign: 'center',
  },

  passwordInputContainer: {
    backgroundColor: 'white',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInputField: {
    fontFamily: 'Prompt-Regular',
    height: 65,
    fontSize: 14,
    width: '90%',
    paddingHorizontal: 10,
  },

  phoneInputContainer: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    height: 80,
  },
  phoneInputTextContainer: {
    paddingHorizontal: 10,
    marginHorizontal: 10,
    backgroundColor: colors.white,
  },
  phoneInputField: {
    fontFamily: 'Prompt-Regular',
    fontSize: 15,
    padding: 0,
  },
  radioButtonLabel: {
    fontFamily: 'Prompt-Regular',
    fontSize: 9,
    textAlign: 'center',
  },

  pickerInput: {
    backgroundColor: 'white',
    width: '100%',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },

  //PADDING & MARGINS
  marginTop10: {
    marginTop: 10,
  },
  marginTop20: {
    marginTop: 20,
  },
  marginTop30: {
    marginTop: 30,
  },
  marginTop60: {
    marginTop: 60,
  },

  uploadView: {
    marginTop: 30,
  },
  linkButton: {
    paddingLeft: 17,
    color: colors.primaryBlue,
    fontSize: 16,
  },
  uploadBtn: {
    marginVertical: 10,
    backgroundColor: colors.lightBlue,
    height: 40,
    width: '50%',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  attachmentDiv: {
    flexDirection: 'row',
  },
  textChange: {
    fontSize: 17,
    color: colors.lightBlue,
  },
  displayDoc: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    height: 150,
    width: 150,
  },
  pdf: {
    flex: 1,
    width: 200,
    height: 200,
  },
});
