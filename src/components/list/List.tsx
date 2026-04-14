import React, {useCallback} from 'react';
import {
  FlatList,
  RefreshControl,
  Dimensions,
  FlatListProps,
} from 'react-native';

const width = Dimensions.get('window').width;

interface AppListProps<T>
  extends Omit<FlatListProps<T>, 'data' | 'renderItem'> {
  data: T[];
  renderItem: ({item}: {item: T}) => React.ReactElement;
  refreshing?: boolean;
  onRefresh?: () => void;
}

const AppList = <T,>({
  data,
  renderItem,
  refreshing = false,
  onRefresh,
  ...rest
}: AppListProps<T>) => {
  const handleRefresh = useCallback(() => {
    if (onRefresh) onRefresh();
  }, [onRefresh]);

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={(item: any, index) => item.id ?? index.toString()}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        ) : undefined
      }
      style={{width}}
      contentContainerStyle={{paddingBottom: 20}}
      {...rest}
    />
  );
};

export default AppList;
