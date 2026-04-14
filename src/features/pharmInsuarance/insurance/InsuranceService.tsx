import {} from 'react-native';
import React from 'react';
import {SafeAreaView} from 'react-native';
import {ScrollView} from 'react-native';
import {PageContainer} from '../../../components/PageContainer';

const InsuranceService = () => {
  return (
    <SafeAreaView>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps={'handled'}>
        <PageContainer></PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

export default InsuranceService;
