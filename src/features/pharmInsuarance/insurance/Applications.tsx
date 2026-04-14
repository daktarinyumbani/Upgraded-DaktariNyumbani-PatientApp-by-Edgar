import {View, SafeAreaView, StyleSheet, ScrollView} from 'react-native';
import React, {useEffect} from 'react';
import {PageContainer} from '../../../components/PageContainer';
import {BasicView} from '../../../components/BasicView';
import {RootState, useAppDispatch} from '../../../app/store';
import {useSelector} from 'react-redux';
import {getUserApplications} from './insuranceSlice';
import InsuranceApplication from '../../../components/InsuranceApplication';

type ApplicationItem = {
  id?: string | number;
  [key: string]: any;
};

const Applications = () => {
  const dispatch = useAppDispatch();

  const {userApplications} = useSelector(
    (state: RootState) => state.insurances,
  );

  const {user} = useSelector((state: RootState) => state.user);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    dispatch(getUserApplications({userId: user.id}));
  }, [dispatch, user?.id]);

  const applications: ApplicationItem[] = userApplications?.applications ?? [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        horizontal={false}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled">
        <PageContainer>
          <BasicView>
            <View style={styles.applicationsContainer}>
              {applications.map((application: ApplicationItem, index: number) => (
                <InsuranceApplication
                  key={application.id ?? index}
                  application={application}
                />
              ))}
            </View>
          </BasicView>
        </PageContainer>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  applicationsContainer: {
    marginVertical: 15,
  },
});

export default Applications;