import React from 'react';
import {SafeAreaView, ScrollView, Linking} from 'react-native';
import styled from 'styled-components/native';

import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';
import {TouchableInfoColumn} from '../../components/list/TouchableInfo';

const Border = styled.View`
  border-bottom-width: 1px;
  border-bottom-color: ${colors.alsoLightGrey};
`;

function Contact() {
  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView style={globalStyles.marginTop30}>
            <TextView type="semiBold" color={colors.primaryBlue} fontSize={30}>
              Contact Us
            </TextView>
          </BasicView>

          <BasicView style={globalStyles.marginTop20}>
            <TouchableInfoColumn
              onPress={() => {
                Linking.openURL('tel:+255718060903');
              }}>
              <TextView fontSize={20} color={colors.darkGrey} type="semiBold">
                Phone
              </TextView>
              <TextView fontSize={14} color={colors.alsoGrey} type="regular">
                +255 718060903
              </TextView>
            </TouchableInfoColumn>

            <Border />

            <TouchableInfoColumn
              onPress={() => {
                Linking.openURL('https://myweb.admindaktarinyumbani.org');
              }}>
              <TextView fontSize={20} color={colors.darkGrey} type="semiBold">
                Website
              </TextView>
              <TextView fontSize={14} color={colors.alsoGrey} type="regular">
                daktarinyumbani.org
              </TextView>
            </TouchableInfoColumn>

            <Border />

            <TouchableInfoColumn
              onPress={() => {
                Linking.openURL(
                  'https://myweb.admindaktarinyumbani.org/privacy-policy',
                );
              }}>
              <TextView fontSize={20} color={colors.darkGrey} type="semiBold">
                Terms and conditions
              </TextView>
              <TextView fontSize={14} color={colors.alsoGrey} type="regular">
                Read the terms
              </TextView>
            </TouchableInfoColumn>

            <Border />

            <TouchableInfoColumn
              onPress={() => {
                Linking.openURL(
                  'https://myweb.admindaktarinyumbani.org/privacy-policy',
                );
              }}>
              <TextView fontSize={20} color={colors.darkGrey} type="semiBold">
                Privacy Policy
              </TextView>
              <TextView fontSize={14} color={colors.alsoGrey} type="regular">
                Read the privacy policy
              </TextView>
            </TouchableInfoColumn>

            <Border />
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

export default Contact;