import React, {useEffect, useState, useCallback} from 'react';
import {
  SafeAreaView,
  ActivityIndicator,
  FlatList,
  StyleSheet,
} from 'react-native';
import {useSelector} from 'react-redux';

import {useAppDispatch, RootState} from '../../app/store';
import {PageContainer} from '../../components/PageContainer';
import {BasicView} from '../../components/BasicView';
import TextView from '../../components/TextView';
import {colors} from '../../utils/colors';
import {globalStyles} from '../../style/global';
import {getBusinesses} from './businessesSlice';
import ListItem from '../../components/list/ListItem';

type BusinessItem = {
  id: number | string;
  name: string;
  bio?: string;
};

function Businesses({navigation}: any) {
  const dispatch = useAppDispatch();
  const {loading, businesses} = useSelector(
    (state: RootState) => state.businesses,
  );

  const [refreshing, setRefreshing] = useState(false);

  const loadBusinesses = useCallback(async () => {
    await dispatch(getBusinesses());
  }, [dispatch]);

  useEffect(() => {
    loadBusinesses();
  }, [loadBusinesses]);

  const onRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      await loadBusinesses();
    } finally {
      setRefreshing(false);
    }
  }, [loadBusinesses]);

  const renderListItem = ({item}: {item: BusinessItem}) => {
    return (
      <ListItem
        onPress={() => navigation.navigate('ViewBusiness', {id: item.id})}
        avatarName={item.name}
        title={item.name}
        description={item.bio}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageContainer>
        <BasicView style={globalStyles.marginTop30}>
          <TextView type="semiBold" color={colors.primaryBlue} fontSize={20}>
            Pharmacy / Insurance / Dialysis
          </TextView>
        </BasicView>

        {loading && !refreshing ? (
          <BasicView style={globalStyles.marginTop30}>
            <ActivityIndicator size={30} color={colors.secondaryOrange} />
          </BasicView>
        ) : null}

        <BasicView style={styles.listWrapper}>
          <FlatList
            data={(businesses ?? []) as BusinessItem[]}
            renderItem={renderListItem}
            keyExtractor={item => String(item.id)}
            onRefresh={onRefresh}
            refreshing={refreshing}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </BasicView>
      </PageContainer>
    </SafeAreaView>
  );
}

export default Businesses;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  listWrapper: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
});