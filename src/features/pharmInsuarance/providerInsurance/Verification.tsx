import {
  ScrollView,
  View,
  Text,
  FlatList,
  StyleSheet,
} from 'react-native';
import React from 'react';

interface InsuranceApplicationItem {
  id: number;
  name: string;
  package: string;
  amount: string;
  status: string;
}

const sampleData: InsuranceApplicationItem[] = [
  {
    id: 1,
    name: 'John Doe',
    package: 'Gold',
    amount: '10,000',
    status: 'Pending',
  },
  {
    id: 2,
    name: 'Jane Smith',
    package: 'Silver',
    amount: '50,000',
    status: 'Verified',
  },
];

const Verification = () => {
  const data = sampleData;

  const getStatusStyle = (status: string) => {
    return status === 'Verified'
      ? styles.statusVerified
      : styles.statusPending;
  };

  const renderItem = ({item}: {item: InsuranceApplicationItem}) => (
    <View style={styles.itemContainer}>
      <Text style={styles.itemName}>{item.name}</Text>
      <Text style={styles.itemText}>{item.package}</Text>
      <Text style={styles.itemText}>{item.amount}</Text>
      <Text style={[styles.itemText, getStatusStyle(item.status)]}>
        {item.status}
      </Text>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Insurance Applications</Text>

      <View style={styles.tableHeader}>
        <Text style={styles.headerText}>Name</Text>
        <Text style={styles.headerText}>Package</Text>
        <Text style={styles.headerText}>Amount</Text>
        <Text style={styles.headerText}>Status</Text>
      </View>

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    paddingVertical: 10,
  },
  itemName: {
    flex: 2,
    fontWeight: 'bold',
  },
  itemText: {
    flex: 1,
    textAlign: 'center',
  },
  statusVerified: {
    color: 'green',
  },
  statusPending: {
    color: 'red',
  },
});

export default Verification;